'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { LottieAnimation } from '@/lib/lottie/types';
import {
  listEmbeddedImages,
  replaceImageData,
  summarizeImageReports,
  qualityFor,
  QUALITY_PRESETS,
  type ImageFormatChoice,
  type QualityPreset,
  type ImageCompressReport,
} from '@/lib/lottie/images';
import {
  prepareLottieImages,
  releasePreparedImages,
  encodePreparedImages,
  type PreparedImage,
  type PixelEncoder,
} from '@/lib/lottie/imagesBrowser';

export interface ImageCompressionSettings {
  enabled: boolean;
  format: ImageFormatChoice;
  preset: QualityPreset;
  customQuality: number;
  shrinkOversized: boolean;
}

export interface ImageCompressionState {
  /** Embedded raster images in the animation */
  imageCount: number;
  busy: boolean;
  /** The animation with compressed images, or null when off / not ready */
  animation: LottieAnimation | null;
  reports: ImageCompressReport[];
  /** Total image bytes after compression for each named preset, measured on this file */
  presetTotals: Partial<Record<Exclude<QualityPreset, 'custom'>, number>>;
  totals: { before: number; after: number; changed: number } | null;
}

/**
 * Decodes the images of `source` once and re-encodes them whenever the settings
 * change. Also measures what every quality preset would give, for the picker.
 */
export function useLottieImageCompression(
  source: LottieAnimation,
  settings: ImageCompressionSettings,
  encoders?: Partial<Record<string, PixelEncoder>>
): ImageCompressionState {
  const imageCount = useMemo(() => listEmbeddedImages(source).length, [source]);
  const [prepared, setPrepared] = useState<{ for: LottieAnimation; images: PreparedImage[] } | null>(null);
  const [result, setResult] = useState<{ animation: LottieAnimation; reports: ImageCompressReport[]; key: string } | null>(null);
  // Measured sizes per preset, for the settings + animation they were measured on
  const [presetTotals, setPresetTotals] = useState<{ key: string; for: LottieAnimation; totals: ImageCompressionState['presetTotals'] }>({
    key: '',
    for: source,
    totals: {},
  });
  const job = useRef(0);

  const wanted = settings.enabled && imageCount > 0;

  // 1. Decode the images once per animation (only when compression is on)
  useEffect(() => {
    if (!wanted) return;
    if (prepared?.for === source) return;
    let cancelled = false;
    prepareLottieImages(source).then((images) => {
      if (cancelled) {
        releasePreparedImages(images);
        return;
      }
      setPrepared((old) => {
        if (old) releasePreparedImages(old.images);
        return { for: source, images };
      });
    });
    return () => {
      cancelled = true;
    };
  }, [wanted, source, prepared]);

  // Free the decoded bitmaps when the page closes
  const preparedRef = useRef(prepared);
  useEffect(() => {
    preparedRef.current = prepared;
  }, [prepared]);
  useEffect(
    () => () => {
      if (preparedRef.current) releasePreparedImages(preparedRef.current.images);
    },
    []
  );

  const quality = qualityFor(settings.preset, settings.customQuality);
  const key = `${settings.format}|${quality}|${settings.shrinkOversized}`;
  const avif = encoders?.['image/avif'];

  // 2. Encode with the chosen settings, then measure the other presets in the background
  useEffect(() => {
    if (!wanted || !prepared || prepared.for !== source) return;
    const mine = ++job.current;
    (async () => {
      const opts = { format: settings.format, shrinkOversized: settings.shrinkOversized, encoders };
      const { reports, replacements } = await encodePreparedImages(prepared.images, { ...opts, quality });
      if (mine !== job.current) return;
      setResult({ animation: replaceImageData(source, replacements), reports, key });

      const totals: ImageCompressionState['presetTotals'] = {};
      for (const [name, q] of Object.entries(QUALITY_PRESETS) as Array<[Exclude<QualityPreset, 'custom'>, number]>) {
        // AVIF encodes take seconds per image: only the chosen preset is measured
        if (q !== quality && settings.format === 'avif') continue;
        const r = q === quality ? reports : (await encodePreparedImages(prepared.images, { ...opts, quality: q })).reports;
        if (mine !== job.current) return;
        totals[name] = summarizeImageReports(r).after;
        setPresetTotals({ key, for: source, totals: { ...totals } });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted, prepared, source, key, avif]);

  const current = wanted && result && result.key === key && prepared?.for === source ? result : null;
  const totalsFresh = wanted && presetTotals.key === key && presetTotals.for === source;
  return {
    imageCount,
    busy: wanted && !current,
    animation: current?.animation ?? null,
    reports: current?.reports ?? [],
    presetTotals: totalsFresh ? presetTotals.totals : {},
    totals: current ? summarizeImageReports(current.reports) : null,
  };
}
