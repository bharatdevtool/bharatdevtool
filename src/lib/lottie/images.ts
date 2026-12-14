// src/lib/lottie/images.ts — Pure helpers for compressing the images embedded in a Lottie.
// The browser-only encoding lives in imagesBrowser.ts.

import type { LottieAnimation, LottieAsset, LottieLayer } from './types';

/** Output format the user picks. 'auto' = WebP, falling back to JPG for opaque images. */
export type ImageFormatChoice = 'auto' | 'webp' | 'jpeg' | 'avif';

export type QualityPreset = 'same' | 'excellent' | 'good' | 'smallest' | 'custom';

/** Encoder quality (0–1) behind each named preset. */
export const QUALITY_PRESETS: Record<Exclude<QualityPreset, 'custom'>, number> = {
  same: 0.9,
  excellent: 0.8,
  good: 0.65,
  smallest: 0.5,
};

export const QUALITY_PRESET_LABELS: Record<Exclude<QualityPreset, 'custom'>, { label: string; hint: string }> = {
  same: { label: 'Looks the same', hint: 'Brand art, gradients' },
  excellent: { label: 'Excellent', hint: 'Best for most files' },
  good: { label: 'Good', hint: 'Backgrounds, banners' },
  smallest: { label: 'Smallest', hint: 'When size matters most' },
};

export function qualityFor(preset: QualityPreset, custom: number): number {
  if (preset === 'custom') return Math.max(0.1, Math.min(1, custom));
  return QUALITY_PRESETS[preset];
}

export interface EmbeddedImage {
  asset: LottieAsset;
  mime: string;
  bytes: number;
}

/** Images stored inside the JSON as data URIs (SVG is vector and left alone). */
export function listEmbeddedImages(animation: LottieAnimation): EmbeddedImage[] {
  return (animation.assets ?? [])
    .filter((a) => typeof a.p === 'string' && /^data:image\/(png|jpe?g|webp|gif|avif|bmp);base64,/i.test(a.p))
    .map((asset) => {
      const p = asset.p as string;
      const mime = p.slice(5, p.indexOf(';')).toLowerCase();
      const b64 = p.slice(p.indexOf(',') + 1);
      const pad = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
      return { asset, mime, bytes: Math.max(0, Math.floor((b64.length * 3) / 4) - pad) };
    });
}

/** Largest absolute value a scale property reaches, as a factor (100 → 1). */
function maxScaleOf(prop: unknown): number {
  if (!prop || typeof prop !== 'object') return 1;
  const k = (prop as { k?: unknown }).k;
  const values: number[] = [];
  const collect = (arr: unknown) => {
    if (Array.isArray(arr)) arr.slice(0, 2).forEach((v) => typeof v === 'number' && values.push(Math.abs(v)));
  };
  if (Array.isArray(k) && k.length > 0 && typeof k[0] === 'object' && k[0] !== null) {
    for (const kf of k as Array<{ s?: unknown; e?: unknown }>) {
      collect(kf.s);
      collect(kf.e);
    }
  } else {
    collect(k);
  }
  return values.length ? Math.max(...values) / 100 : 1;
}

function layerScale(layer: LottieLayer, byInd: Map<number, LottieLayer>): number {
  let scale = maxScaleOf((layer.ks as { s?: unknown } | undefined)?.s);
  let parent = typeof layer.parent === 'number' ? byInd.get(layer.parent) : undefined;
  const seen = new Set<LottieLayer>([layer]);
  while (parent && !seen.has(parent)) {
    seen.add(parent);
    scale *= maxScaleOf((parent.ks as { s?: unknown } | undefined)?.s);
    parent = typeof parent.parent === 'number' ? byInd.get(parent.parent) : undefined;
  }
  return scale;
}

/**
 * The biggest factor an image asset is drawn at, relative to its declared w × h
 * (layer scale times its parents' scale). Precomp scaling is not followed, which is
 * why callers keep 2× headroom.
 */
export function imageDisplayScale(animation: LottieAnimation, assetId: string): number {
  const comps: LottieLayer[][] = [];
  if (Array.isArray(animation.layers)) comps.push(animation.layers);
  for (const a of animation.assets ?? []) if (Array.isArray(a.layers)) comps.push(a.layers);
  let max = 0;
  for (const layers of comps) {
    const byInd = new Map<number, LottieLayer>();
    for (const l of layers) if (typeof l.ind === 'number') byInd.set(l.ind, l);
    for (const l of layers) {
      if (l.ty === 2 && l.refId === assetId) max = Math.max(max, layerScale(l, byInd));
    }
  }
  return max > 0 ? max : 1;
}

/**
 * Pixel size an image can be reduced to without looking softer: 2× the size it is
 * drawn at (sharp on phone screens), and never below its declared w × h (lottie-android
 * scales bitmaps to w × h on load). Returns null when no reduction is worthwhile.
 */
export function targetImageSize(
  naturalW: number,
  naturalH: number,
  declaredW: number | undefined,
  declaredH: number | undefined,
  displayScale: number
): { width: number; height: number } | null {
  if (!naturalW || !naturalH) return null;
  const dw = declaredW && declaredW > 0 ? declaredW : naturalW;
  const dh = declaredH && declaredH > 0 ? declaredH : naturalH;
  const maxW = Math.max(dw, dw * displayScale * 2);
  const maxH = Math.max(dh, dh * displayScale * 2);
  const ratio = Math.min(maxW / naturalW, maxH / naturalH);
  if (ratio >= 0.95) return null; // less than 5% smaller: not worth a resample
  return { width: Math.max(1, Math.round(naturalW * ratio)), height: Math.max(1, Math.round(naturalH * ratio)) };
}

/** MIME types to try, in order, for one image. An empty list means "keep the original". */
export function outputCandidates(format: ImageFormatChoice, hasAlpha: boolean): string[] {
  switch (format) {
    case 'webp':
      return ['image/webp'];
    case 'jpeg':
      return hasAlpha ? [] : ['image/jpeg'];
    case 'avif':
      return ['image/avif'];
    case 'auto':
    default:
      return hasAlpha ? ['image/webp'] : ['image/webp', 'image/jpeg'];
  }
}

export type ImageSkipReason = 'transparent' | 'unsupported' | 'larger' | 'decode-failed';

export interface ImageCompressReport {
  assetId: string;
  beforeBytes: number;
  afterBytes: number;
  beforeMime: string;
  afterMime: string;
  width: number;
  height: number;
  newWidth: number;
  newHeight: number;
  /** Set when the original was kept */
  skipped?: ImageSkipReason;
}

/** Returns a copy of the animation with the given assets' data URIs replaced. */
export function replaceImageData(animation: LottieAnimation, replacements: Map<string, string>): LottieAnimation {
  if (replacements.size === 0) return animation;
  const clone: LottieAnimation = JSON.parse(JSON.stringify(animation));
  for (const asset of clone.assets ?? []) {
    const uri = replacements.get(asset.id);
    if (uri) {
      asset.p = uri;
      asset.u = '';
      asset.e = 1;
    }
  }
  return clone;
}

export function summarizeImageReports(reports: ImageCompressReport[]): { before: number; after: number; changed: number } {
  let before = 0;
  let after = 0;
  let changed = 0;
  for (const r of reports) {
    before += r.beforeBytes;
    after += r.skipped ? r.beforeBytes : r.afterBytes;
    if (!r.skipped) changed++;
  }
  return { before, after, changed };
}
