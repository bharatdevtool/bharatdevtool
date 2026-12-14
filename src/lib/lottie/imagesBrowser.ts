// src/lib/lottie/imagesBrowser.ts — Browser-only: decode the images embedded in a Lottie
// once, then re-encode them (WebP / JPG / AVIF) at a chosen quality. Nothing leaves the page.

import type { LottieAnimation } from './types';
import { uint8ArrayToBase64 } from './dotLottie';
import {
  listEmbeddedImages,
  imageDisplayScale,
  targetImageSize,
  outputCandidates,
  type ImageFormatChoice,
  type ImageCompressReport,
} from './images';

/** Encodes RGBA pixels to bytes, for formats the canvas cannot write (AVIF). */
export type PixelEncoder = (pixels: ImageData, quality: number) => Promise<Uint8Array>;

export interface PreparedImage {
  assetId: string;
  mime: string;
  bytes: number;
  width: number;
  height: number;
  /** Size to shrink to when "shrink oversized images" is on; null = already small enough */
  target: { width: number; height: number } | null;
  hasAlpha: boolean;
  bitmap: ImageBitmap;
}

export interface EncodeImagesOptions {
  format: ImageFormatChoice;
  /** 0–1 */
  quality: number;
  shrinkOversized: boolean;
  /** Extra encoders by MIME type, e.g. { 'image/avif': encodeAvif } */
  encoders?: Partial<Record<string, PixelEncoder>>;
}

function dataUriToBytes(uri: string): Uint8Array {
  const bin = atob(uri.slice(uri.indexOf(',') + 1));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

type AnyCanvas = OffscreenCanvas | HTMLCanvasElement;

function makeCanvas(w: number, h: number): AnyCanvas {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function draw(bitmap: ImageBitmap, w: number, h: number): { canvas: AnyCanvas; ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D } {
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null;
  if (!ctx) throw new Error('Canvas is not available');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, w, h);
  return { canvas, ctx };
}

async function canvasToBlob(canvas: AnyCanvas, type: string, quality: number): Promise<Blob | null> {
  if ('convertToBlob' in canvas) return canvas.convertToBlob({ type, quality });
  return new Promise((resolve) => (canvas as HTMLCanvasElement).toBlob(resolve, type, quality));
}

function hasTransparency(ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D, w: number, h: number): boolean {
  const data = ctx.getImageData(0, 0, w, h).data;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true;
  return false;
}

/** Decodes every embedded raster image once. Release with releasePreparedImages(). */
export async function prepareLottieImages(animation: LottieAnimation): Promise<PreparedImage[]> {
  const out: PreparedImage[] = [];
  for (const { asset, mime, bytes } of listEmbeddedImages(animation)) {
    try {
      const blob = new Blob([dataUriToBytes(asset.p as string) as Uint8Array<ArrayBuffer>], { type: mime });
      const bitmap = await createImageBitmap(blob);
      const { ctx } = draw(bitmap, bitmap.width, bitmap.height);
      out.push({
        assetId: asset.id,
        mime,
        bytes,
        width: bitmap.width,
        height: bitmap.height,
        target: targetImageSize(bitmap.width, bitmap.height, asset.w, asset.h, imageDisplayScale(animation, asset.id)),
        hasAlpha: mime === 'image/jpeg' ? false : hasTransparency(ctx, bitmap.width, bitmap.height),
        bitmap,
      });
    } catch {
      // Undecodable image: left as it is
    }
  }
  return out;
}

export function releasePreparedImages(images: PreparedImage[]): void {
  for (const img of images) img.bitmap.close();
}

/**
 * Re-encodes each image and keeps the result only when it is smaller.
 * Returns per-image reports and the data URIs to put back (see replaceImageData).
 */
export async function encodePreparedImages(
  images: PreparedImage[],
  options: EncodeImagesOptions
): Promise<{ reports: ImageCompressReport[]; replacements: Map<string, string> }> {
  const reports: ImageCompressReport[] = [];
  const replacements = new Map<string, string>();

  for (const img of images) {
    const size = options.shrinkOversized && img.target ? img.target : { width: img.width, height: img.height };
    const base: ImageCompressReport = {
      assetId: img.assetId,
      beforeBytes: img.bytes,
      afterBytes: img.bytes,
      beforeMime: img.mime,
      afterMime: img.mime,
      width: img.width,
      height: img.height,
      newWidth: img.width,
      newHeight: img.height,
    };

    const candidates = outputCandidates(options.format, img.hasAlpha);
    if (candidates.length === 0) {
      reports.push({ ...base, skipped: 'transparent' });
      continue;
    }

    let best: { bytes: Uint8Array; mime: string } | null = null;
    let anySupported = false;
    try {
      const { canvas, ctx } = draw(img.bitmap, size.width, size.height);
      for (const mime of candidates) {
        let bytes: Uint8Array | null = null;
        const custom = options.encoders?.[mime];
        if (custom) {
          bytes = await custom(ctx.getImageData(0, 0, size.width, size.height), options.quality);
        } else {
          const blob = await canvasToBlob(canvas, mime, options.quality);
          // Browsers that cannot write a format silently return PNG
          if (blob && blob.type === mime) bytes = new Uint8Array(await blob.arrayBuffer());
        }
        if (!bytes) continue;
        anySupported = true;
        if (!best || bytes.byteLength < best.bytes.byteLength) best = { bytes, mime };
      }
    } catch {
      reports.push({ ...base, skipped: 'decode-failed' });
      continue;
    }

    if (!anySupported || !best) {
      reports.push({ ...base, skipped: 'unsupported' });
      continue;
    }
    if (best.bytes.byteLength >= img.bytes) {
      reports.push({ ...base, skipped: 'larger' });
      continue;
    }
    replacements.set(img.assetId, `data:${best.mime};base64,${uint8ArrayToBase64(best.bytes)}`);
    reports.push({
      ...base,
      afterBytes: best.bytes.byteLength,
      afterMime: best.mime,
      newWidth: size.width,
      newHeight: size.height,
    });
  }
  return { reports, replacements };
}
