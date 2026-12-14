'use client';

import { Image as ImageIcon, Loader2, AlertTriangle } from 'lucide-react';
import {
  QUALITY_PRESETS,
  QUALITY_PRESET_LABELS,
  type ImageFormatChoice,
  type QualityPreset,
  type ImageSkipReason,
} from '@/lib/lottie/images';
import type { ImageCompressionSettings, ImageCompressionState } from '@/hooks/useLottieImageCompression';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

const FORMATS: Array<{ id: ImageFormatChoice; label: string; hint: string; webOnly?: boolean }> = [
  { id: 'auto', label: 'Auto', hint: 'WebP, or JPG if smaller' },
  { id: 'webp', label: 'WebP', hint: 'Keeps transparency' },
  { id: 'jpeg', label: 'JPG', hint: 'Opaque images only' },
  { id: 'avif', label: 'AVIF', hint: 'Smallest · web only', webOnly: true },
];

const SKIP_TEXT: Record<ImageSkipReason, string> = {
  transparent: 'kept: has transparency (JPG has none)',
  unsupported: 'kept: this browser cannot write that format',
  larger: 'kept: already smaller',
  'decode-failed': 'kept: could not be read',
};

const MIME_SHORT = (m: string) => m.replace('image/', '').replace('jpeg', 'jpg').toUpperCase();

export default function ImageCompressionPanel({
  settings,
  onChange,
  state,
  avifAvailable,
}: {
  settings: ImageCompressionSettings;
  onChange: (next: ImageCompressionSettings) => void;
  state: ImageCompressionState;
  /** False while the AVIF encoder is not offered */
  avifAvailable: boolean;
}) {
  const set = (patch: Partial<ImageCompressionSettings>) => onChange({ ...settings, ...patch });
  const none = state.imageCount === 0;

  return (
    <div className="p-5 rounded-xl bg-card border border-border space-y-4 text-xs">
      <label className={`flex items-start gap-2.5 ${none ? 'opacity-60' : 'cursor-pointer'}`}>
        <input
          type="checkbox"
          disabled={none}
          checked={settings.enabled && !none}
          onChange={(e) => set({ enabled: e.target.checked })}
          className="mt-0.5 rounded accent-primary"
        />
        <span>
          <span className="font-semibold text-sm text-foreground flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-primary" /> Compress images
            {state.busy && <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />}
          </span>
          <span className="text-[11px] text-muted-foreground block">
            {none
              ? 'This animation has no embedded images.'
              : `${state.imageCount} embedded ${state.imageCount === 1 ? 'image' : 'images'}. Images are often most of a Lottie file.`}
          </span>
        </span>
      </label>

      {settings.enabled && !none && (
        <>
          <div className="space-y-1.5">
            <span className="font-medium text-foreground block">Format</span>
            <div className="grid grid-cols-2 gap-1.5">
              {FORMATS.filter((f) => f.id !== 'avif' || avifAvailable).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => set({ format: f.id })}
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    settings.format === f.id
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-secondary/40 border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <span className="block font-semibold">{f.label}</span>
                  <span className="block text-[10px] opacity-80">{f.hint}</span>
                </button>
              ))}
            </div>
            {settings.format === 'avif' && (
              <p className="flex items-start gap-1 text-[11px] text-amber-600 dark:text-amber-400">
                <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
                AVIF images show blank in lottie-android and on iOS before 16. Use WebP for apps.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="font-medium text-foreground block">Quality</span>
            <div className="space-y-1">
              {(Object.keys(QUALITY_PRESETS) as Array<Exclude<QualityPreset, 'custom'>>).map((p) => {
                const total = state.presetTotals[p];
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => set({ preset: p })}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-colors ${
                      settings.preset === p
                        ? 'bg-primary/10 border-primary text-primary'
                        : 'bg-secondary/40 border-border text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span>
                      <span className="font-semibold">{QUALITY_PRESET_LABELS[p].label}</span>{' '}
                      <span className="text-[10px] opacity-80">· {QUALITY_PRESET_LABELS[p].hint}</span>
                    </span>
                    <span className="font-mono text-[11px]">{total !== undefined ? formatBytes(total) : settings.format === 'avif' ? '' : '…'}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => set({ preset: 'custom' })}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-colors ${
                  settings.preset === 'custom'
                    ? 'bg-primary/10 border-primary text-primary'
                    : 'bg-secondary/40 border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                <span className="font-semibold">Custom</span>
                <span className="font-mono text-[11px]">{Math.round(settings.customQuality * 100)}%</span>
              </button>
              {settings.preset === 'custom' && (
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={Math.round(settings.customQuality * 100)}
                  onChange={(e) => set({ customQuality: Number(e.target.value) / 100 })}
                  className="w-full accent-primary"
                  aria-label="Image quality"
                />
              )}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Sizes are measured on your images{settings.format === 'avif' ? ' (AVIF: only the chosen level, it is slow to encode)' : ''}.
              &quot;Looks the same&quot; is very close to the original but not pixel-identical.
            </p>
          </div>

          <label className="flex items-start gap-2.5 p-2.5 rounded-lg bg-secondary/30 border border-border cursor-pointer hover:bg-secondary/50 transition-colors">
            <input
              type="checkbox"
              checked={settings.shrinkOversized}
              onChange={(e) => set({ shrinkOversized: e.target.checked })}
              className="mt-0.5 rounded accent-primary"
            />
            <span>
              <span className="font-medium text-foreground block">Shrink oversized images</span>
              <span className="text-[11px] text-muted-foreground block">
                Reduces images stored much larger than they are shown. Keeps 2× the shown size so they stay sharp on phone screens.
              </span>
            </span>
          </label>

          {state.totals && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-medium text-foreground">
                <span>Images</span>
                <span className="font-mono">
                  {formatBytes(state.totals.before)} → <span className="text-emerald-500">{formatBytes(state.totals.after)}</span>
                </span>
              </div>
              <ul className="max-h-48 overflow-auto developer-scrollbar space-y-1 pr-1">
                {state.reports.map((r) => (
                  <li key={r.assetId} className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-secondary/30 font-mono text-[11px]">
                    <span className="truncate text-foreground" title={r.assetId}>
                      {r.assetId}
                    </span>
                    {r.skipped ? (
                      <span className="text-muted-foreground shrink-0">{SKIP_TEXT[r.skipped]}</span>
                    ) : (
                      <span className="text-muted-foreground shrink-0">
                        {MIME_SHORT(r.beforeMime)} {formatBytes(r.beforeBytes)} →{' '}
                        <span className="text-emerald-500">
                          {MIME_SHORT(r.afterMime)} {formatBytes(r.afterBytes)}
                        </span>
                        {(r.newWidth !== r.width || r.newHeight !== r.height) && ` · ${r.newWidth}×${r.newHeight}`}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
