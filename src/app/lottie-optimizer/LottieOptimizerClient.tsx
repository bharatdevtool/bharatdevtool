'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import ToolLayout from '@/components/layout/ToolLayout';
import { analytics } from '@/lib/analytics';
import { ANALYTICS_EVENTS } from '@/config/site';
import ErrorMessage from '@/components/ui/ErrorMessage';
import CopyButton from '@/components/ui/CopyButton';
import { optimizeLottie } from '@/lib/lottie/optimizer';
import { parseLottieJSON, sanitizeAnimationForPrivacy } from '@/lib/lottie/parser';
import { EMPTY_ANIMATION } from '@/lib/lottie/samples';
import { useLottieSamples } from '@/hooks/useLottieSamples';
import { sendToJsonDiff } from '@/lib/staticHandoff';
import { setCrossToolData } from '@/lib/crossToolData';
import { useCrossToolData } from '@/hooks/useCrossToolData';
import { extractLottieFromFile, createDotLottie } from '@/lib/lottie/dotLottie';
import type { LottieAnimation, LottieOptimizationOptions } from '@/lib/lottie/types';
import type { AnimationItem } from 'lottie-web';
import { loadLottie } from '@/lib/lottie/loader';
import { silentAudioFactory } from '@/lib/lottie/audio';
import { useFileDrop } from '@/hooks/useFileDrop';
import DropOverlay from '@/components/ui/DropOverlay';
import ImageCompressionPanel from '@/components/lottie/ImageCompressionPanel';
import { encodeAvif } from '@/lib/image/avif';
import { useLottieImageCompression, type ImageCompressionSettings } from '@/hooks/useLottieImageCompression';
import {
  Download,
  Upload,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  GitCompare,
  Sliders,
  AlertTriangle,
  Info,
  ShieldCheck,
  Image as ImageIcon,
} from 'lucide-react';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/** Runs the optimizer, falling back to the untouched input if it throws on malformed data */
function optimizeOrPassthrough(
  animationData: LottieAnimation,
  rawJson: string,
  opts: Partial<LottieOptimizationOptions>
) {
  try {
    return optimizeLottie(animationData, opts);
  } catch {
    const size = new TextEncoder().encode(rawJson).length;
    return {
      optimizedAnimation: animationData,
      optimizedJson: rawJson,
      originalSize: size,
      optimizedSize: size,
      savedBytes: 0,
      savingsPercentage: 0,
    };
  }
}

// Stable object: the AVIF encoder (a worker) loads only when AVIF is picked
const AVIF_ENCODERS = { 'image/avif': encodeAvif };

export default function LottieOptimizerClient() {
  const router = useRouter();
  const [animationData, setAnimationData] = useState<LottieAnimation>(EMPTY_ANIMATION);
  const [rawJson, setRawJson] = useState<string>(() => JSON.stringify(EMPTY_ANIMATION, null, 2));
  const [error, setError] = useState<string | null>(null);

  const { samples: LOTTIE_SAMPLES, activeSampleId, selectSample, markUserContent } = useLottieSamples(
    (_sample, loaded) => {
      setAnimationData(loaded.animation);
      setRawJson(loaded.rawJson);
      setError(null);
    },
    (message) => setError(message)
  );

  // Check for incoming cross-tool data on mount
  useCrossToolData<{ lottieJson: string }>('lottie-optimizer', ({ lottieJson }) => {
    const parsed = parseLottieJSON(lottieJson);
    if (parsed.success && parsed.animation) {
      setAnimationData(parsed.animation);
      setRawJson(lottieJson);
      markUserContent();
    }
  });

  // Optimization Options State
  const [precision, setPrecision] = useState<number | 'off'>(2);
  const [removeNames, setRemoveNames] = useState<boolean>(false);
  const [removeMarkers, setRemoveMarkers] = useState<boolean>(false);
  const [removeHidden, setRemoveHidden] = useState<boolean>(false);
  const [removeMetadata] = useState<boolean>(false);
  const [minifyWhitespace, setMinifyWhitespace] = useState<boolean>(true);

  // Image compression (opt-in; runs before the JSON transforms)
  const [imageSettings, setImageSettings] = useState<ImageCompressionSettings>({
    enabled: false,
    format: 'auto',
    preset: 'excellent',
    customQuality: 0.75,
    shrinkOversized: true,
  });
  const imageState = useLottieImageCompression(animationData, imageSettings, AVIF_ENCODERS);
  const imagesApplied = imageSettings.enabled && imageState.animation !== null;

  // Playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Player container refs
  const originalContainerRef = useRef<HTMLDivElement>(null);
  const optimizedContainerRef = useRef<HTMLDivElement>(null);
  const originalAnimRef = useRef<AnimationItem | null>(null);
  const optimizedAnimRef = useRef<AnimationItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Calculate optimization result. Sizes are always measured against the original file.
  const optimizationResult = useMemo(() => {
    const input = imagesApplied && imageState.animation ? imageState.animation : animationData;
    const result = optimizeOrPassthrough(input, rawJson, {
      roundPrecision: precision === 'off' ? false : precision,
      removeEditorNames: removeNames,
      removeMarkers,
      removeHiddenLayers: removeHidden,
      removeMetadata,
      minifyWhitespace,
    });
    if (input === animationData) return result;
    const originalSize = new TextEncoder().encode(JSON.stringify(animationData)).length;
    return {
      ...result,
      originalSize,
      savedBytes: Math.max(0, originalSize - result.optimizedSize),
      savingsPercentage: originalSize > 0 ? Math.round(((originalSize - result.optimizedSize) / originalSize) * 1000) / 10 : 0,
    };
  }, [animationData, imagesApplied, imageState.animation, precision, removeNames, removeMarkers, removeHidden, removeMetadata, minifyWhitespace, rawJson]);

  // JSON Diff is a static page: it reads the hand-off from localStorage (see src/lib/staticHandoff.ts).
  const handleCompareInJsonDiff = () => {
    const ok = sendToJsonDiff(
      JSON.stringify(animationData, null, 2),
      JSON.stringify(optimizationResult.optimizedAnimation, null, 2)
    );
    if (!ok) setError('This animation is too large to open in JSON Diff. Download both files and compare them there.');
  };

  // The same comparison for the .lottie download (zipped; embedded images and sound stored as files).
  const dotLottieSizes = useMemo(() => {
    try {
      const original = createDotLottie(animationData, { name: 'original', id: 'original' }).byteLength;
      const optimized = createDotLottie(optimizationResult.optimizedAnimation, { name: 'optimized', id: 'optimized' }).byteLength;
      const percent = original > 0 ? Math.round(((original - optimized) / original) * 1000) / 10 : 0;
      return { original, optimized, percent };
    } catch {
      return null;
    }
  }, [animationData, optimizationResult.optimizedAnimation]);

  // Load and synchronize side-by-side players
  useEffect(() => {
    let isCancelled = false;

    async function loadPlayers() {
      if (!originalContainerRef.current || !optimizedContainerRef.current) return;

      if (originalAnimRef.current) originalAnimRef.current.destroy();
      if (optimizedAnimRef.current) optimizedAnimRef.current.destroy();

      try {
        const lottie = await loadLottie();
        if (isCancelled) return;

        // Original Player
        originalAnimRef.current = lottie.loadAnimation({
          audioFactory: silentAudioFactory,
          container: originalContainerRef.current,
          renderer: 'svg',
          loop: true,
          autoplay: isPlaying,
          animationData: sanitizeAnimationForPrivacy(animationData),
          rendererSettings: { preserveAspectRatio: 'xMidYMid meet' },
        });

        // Optimized Player
        optimizedAnimRef.current = lottie.loadAnimation({
          audioFactory: silentAudioFactory,
          container: optimizedContainerRef.current,
          renderer: 'svg',
          loop: true,
          autoplay: isPlaying,
          animationData: sanitizeAnimationForPrivacy(optimizationResult.optimizedAnimation),
          rendererSettings: { preserveAspectRatio: 'xMidYMid meet' },
        });

        // Synchronize frames
        originalAnimRef.current.addEventListener('enterFrame', () => {
          if (
            originalAnimRef.current &&
            optimizedAnimRef.current &&
            Math.abs(originalAnimRef.current.currentFrame - optimizedAnimRef.current.currentFrame) > 2
          ) {
            optimizedAnimRef.current.goToAndPlay(originalAnimRef.current.currentFrame, true);
          }
        });
      } catch (err) {
        setError(`Failed to render comparison players: ${(err as Error).message}`);
      }
    }

    loadPlayers();

    return () => {
      isCancelled = true;
      if (originalAnimRef.current) originalAnimRef.current.destroy();
      if (optimizedAnimRef.current) optimizedAnimRef.current.destroy();
    };
  }, [animationData, optimizationResult.optimizedAnimation]);

  // Handle Play/Pause
  const togglePlay = () => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        originalAnimRef.current?.play();
        optimizedAnimRef.current?.play();
      } else {
        originalAnimRef.current?.pause();
        optimizedAnimRef.current?.pause();
      }
      return next;
    });
  };

  const handleRestart = () => {
    originalAnimRef.current?.goToAndPlay(0, true);
    optimizedAnimRef.current?.goToAndPlay(0, true);
    setIsPlaying(true);
  };

  async function loadFile(file: File) {
    const res = await extractLottieFromFile(file);
    if (!res.success || !res.animation) {
      setError(res.error || 'Failed to parse animation file.');
      return;
    }

    setAnimationData(res.animation);
    setRawJson(res.rawJson || JSON.stringify(res.animation, null, 2));
    markUserContent();
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    analytics.track(ANALYTICS_EVENTS.LOAD_LOTTIE, { tool: 'optimizer', format: file.name.toLowerCase().endsWith('.lottie') ? 'lottie' : 'json' });
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void loadFile(file);
  };

  const dragging = useFileDrop((files) => void loadFile(files[0]));

  const handleSampleSelect = (id: string) => selectSample(id);

  // Fixed labels and counts only
  const trackImages = () => {
    if (!imagesApplied || !imageState.totals) return;
    const { before, after, changed } = imageState.totals;
    analytics.track(ANALYTICS_EVENTS.COMPRESS_LOTTIE_IMAGES, {
      image_format: imageSettings.format,
      quality: imageSettings.preset,
      shrink: imageSettings.shrinkOversized ? 'yes' : 'no',
      images: changed,
      savings_percent: before > 0 ? Math.round(((before - after) / before) * 100) : 0,
    });
  };

  const handleDownload = () => {
    const blob = new Blob([optimizationResult.optimizedJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `optimized-${animationData.nm || 'animation'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    analytics.track(ANALYTICS_EVENTS.OPTIMIZE_LOTTIE, {
      format: 'json',
      savings_percent: optimizationResult.savingsPercentage,
    });
    trackImages();
  };

  const handleDownloadDotLottie = () => {
    const bytes = createDotLottie(optimizationResult.optimizedAnimation, {
      name: animationData.nm || 'animation',
      id: animationData.nm?.toLowerCase().replace(/\s+/g, '_') || 'animation_1',
    });
    const blob = new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `optimized-${animationData.nm || 'animation'}.lottie`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    analytics.track(ANALYTICS_EVENTS.OPTIMIZE_LOTTIE, {
      format: 'lottie',
      savings_percent: optimizationResult.savingsPercentage,
    });
    trackImages();
  };

  return (
    <ToolLayout toolId="lottie-optimizer">
      <DropOverlay active={dragging} label="Drop a .json or .lottie animation to optimize" />
      <div className="space-y-6">
        {/* Top Control Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3.5 rounded-xl bg-card border border-border">
          {/* Sample Pills */}
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="font-semibold text-foreground flex items-center gap-1.5 shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-primary" /> Test Samples:
            </span>
            {LOTTIE_SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSampleSelect(s.id)}
                className={`px-2.5 py-1 rounded-lg border transition-colors ${
                  activeSampleId === s.id
                    ? 'bg-primary/10 border-primary text-primary font-medium'
                    : 'bg-muted/50 border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.lottie,application/json,application/zip"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors shadow-2xs"
            >
              <Upload className="w-3.5 h-3.5" /> Upload File (.json / .lottie)
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" /> Download .json
            </button>
            <button
              type="button"
              onClick={handleDownloadDotLottie}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium transition-colors shadow-2xs"
              title="Download compressed dotLottie (.lottie) archive"
            >
              <Download className="w-3.5 h-3.5" /> Download .lottie
            </button>
          </div>
        </div>

        {error && <ErrorMessage message={error} />}

        {/* Reduction Metrics Banner */}
        <div className="p-5 rounded-2xl bg-card border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
              Optimization Summary
            </span>
            <div className="flex flex-wrap gap-x-8 gap-y-3 pt-1">
              <SizeComparison
                label="JSON"
                before={optimizationResult.originalSize}
                after={optimizationResult.optimizedSize}
                percent={optimizationResult.savingsPercentage}
              />
              {dotLottieSizes && (
                <SizeComparison
                  label=".lottie"
                  before={dotLottieSizes.original}
                  after={dotLottieSizes.optimized}
                  percent={dotLottieSizes.percent}
                />
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {optimizationResult.savedBytes > 0 && imagesApplied
                ? `Saved ${formatBytes(optimizationResult.savedBytes)} (${optimizationResult.savingsPercentage}% smaller): images re-saved at the quality you picked, plus the JSON settings below. Compare both players before downloading.`
                : optimizationResult.savedBytes > 0
                ? `Saved ${formatBytes(optimizationResult.savedBytes)} of JSON (${optimizationResult.savingsPercentage}% smaller) using conservative, non-destructive transforms.`
                : 'Already compact with these settings. Try lower precision or removing names and metadata.'}
            </p>
            {imageState.imageCount > 0 && !imageSettings.enabled && (
              <button
                type="button"
                onClick={() => setImageSettings((prev) => ({ ...prev, enabled: true }))}
                className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/30 text-primary text-xs font-semibold hover:bg-primary/15 transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                This file has {imageState.imageCount} embedded {imageState.imageCount === 1 ? 'image' : 'images'}: compress {imageState.imageCount === 1 ? 'it' : 'them'} to WebP or JPG
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <CopyButton text={optimizationResult.optimizedJson} label="Copy Optimized JSON" />
            <button
              type="button"
              onClick={handleCompareInJsonDiff}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary border border-border text-xs font-medium text-foreground hover:bg-muted transition-colors"
            >
              <GitCompare className="w-3.5 h-3.5 text-primary" /> Compare in JSON Diff
            </button>
          </div>
        </div>

        {/* Studio Grid: Options on Left, Synchronized Visual Players on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Options Panel (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <ImageCompressionPanel
              settings={imageSettings}
              onChange={setImageSettings}
              state={imageState}
              avifAvailable
            />

            <div className="p-5 rounded-xl bg-card border border-border space-y-4 text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="font-semibold text-sm text-foreground flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-primary" /> Conservative Settings
                </span>
                <span className="text-[11px] text-muted-foreground font-medium">Reversible</span>
              </div>

              {/* Setting 1: Precision */}
              <div className="space-y-1.5">
                <label className="font-medium text-foreground block">
                  Float Coordinate Precision
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: 'Off', val: 'off' },
                    { label: '3 Dec', val: 3 },
                    { label: '2 Dec', val: 2 },
                    { label: '1 Dec', val: 1 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setPrecision(p.val as number | 'off')}
                      className={`py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                        precision === p.val
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-secondary border-border text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Rounds non-integer floats (e.g. 14.2857 → 14.29). Never rounds integers.
                </p>
              </div>

              {/* Setting 2: Whitespace */}
              <label className="flex items-start gap-2.5 p-2.5 rounded-lg bg-secondary/30 border border-border cursor-pointer hover:bg-secondary/50 transition-colors">
                <input
                  type="checkbox"
                  checked={minifyWhitespace}
                  onChange={(e) => setMinifyWhitespace(e.target.checked)}
                  className="mt-0.5 rounded accent-primary"
                />
                <div>
                  <span className="font-medium text-foreground block">Minify Whitespace</span>
                  <span className="text-[11px] text-muted-foreground block">
                    Removes indentation and newline spaces for standard production deployment.
                  </span>
                </div>
              </label>

              {/* Setting 3: Remove Editor Names */}
              <label className="flex items-start gap-2.5 p-2.5 rounded-lg bg-secondary/30 border border-border cursor-pointer hover:bg-secondary/50 transition-colors">
                <input
                  type="checkbox"
                  checked={removeNames}
                  onChange={(e) => setRemoveNames(e.target.checked)}
                  className="mt-0.5 rounded accent-primary"
                />
                <div>
                  <span className="font-medium text-foreground block">Strip Layer Names (&quot;nm&quot;)</span>
                  <span className="text-[11px] text-muted-foreground block">
                    Removes designer reference names created in After Effects without altering rendering.
                  </span>
                </div>
              </label>

              {/* Setting 4: Remove Markers */}
              <label className="flex items-start gap-2.5 p-2.5 rounded-lg bg-secondary/30 border border-border cursor-pointer hover:bg-secondary/50 transition-colors">
                <input
                  type="checkbox"
                  checked={removeMarkers}
                  onChange={(e) => setRemoveMarkers(e.target.checked)}
                  className="mt-0.5 rounded accent-primary"
                />
                <div>
                  <span className="font-medium text-foreground block">Strip Timeline Markers</span>
                  <span className="text-[11px] text-muted-foreground block">
                    Removes non-essential timeline annotations and comment tags.
                  </span>
                </div>
              </label>

              {/* Setting 5: Remove Hidden Layers */}
              <label className="flex items-start gap-2.5 p-2.5 rounded-lg bg-secondary/30 border border-border cursor-pointer hover:bg-secondary/50 transition-colors">
                <input
                  type="checkbox"
                  checked={removeHidden}
                  onChange={(e) => setRemoveHidden(e.target.checked)}
                  className="mt-0.5 rounded accent-primary"
                />
                <div>
                  <span className="font-medium text-foreground block">Remove Disabled Layers (&quot;hd&quot;)</span>
                  <span className="text-[11px] text-muted-foreground flex items-start gap-1">
                    <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0 text-amber-500" />
                    Only check if your application does not dynamically toggle hidden layers with code.
                  </span>
                </div>
              </label>
            </div>

            {/* Quick Bridge to Other Tools */}
            <div className="p-4 rounded-xl bg-card border border-border space-y-2 text-xs">
              <span className="font-semibold text-foreground uppercase tracking-wider block text-[11px]">
                Workflows
              </span>
              <button
                type="button"
                onClick={() => {
                  setCrossToolData('lottie-player', { lottieJson: optimizationResult.optimizedJson });
                  router.push('/lottie-player');
                }}
                className="w-full flex items-center justify-between p-2 rounded-lg bg-secondary/40 hover:bg-secondary text-foreground transition-colors cursor-pointer text-left"
              >
                <span className="flex items-center gap-2">
                  <Play className="w-3.5 h-3.5 text-primary" /> Test Optimized in Player
                </span>
                <span>→</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCrossToolData('lottie-validator', { lottieJson: optimizationResult.optimizedJson });
                  router.push('/lottie-validator');
                }}
                className="w-full flex items-center justify-between p-2 rounded-lg bg-secondary/40 hover:bg-secondary text-foreground transition-colors cursor-pointer text-left"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Validate Optimized JSON
                </span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Side-by-Side Synchronized Viewports (8 Cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Original Canvas */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="font-semibold text-foreground">Original File</span>
                  <span className="font-mono text-muted-foreground">
                    {formatBytes(optimizationResult.originalSize)}
                  </span>
                </div>
                <div className="h-[280px] rounded-xl border border-border bg-[#090E17] flex items-center justify-center p-4 overflow-hidden shadow-inner">
                  <div ref={originalContainerRef} className="w-full h-full flex items-center justify-center pointer-events-none" />
                </div>
              </div>

              {/* Optimized Canvas */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="font-semibold text-emerald-500">Optimized Result</span>
                  <span className="flex items-center gap-1.5 font-mono text-emerald-500 font-bold">
                    {formatBytes(optimizationResult.optimizedSize)}
                    <SavingsBadge percent={optimizationResult.savingsPercentage} />
                  </span>
                </div>
                <div className="h-[280px] rounded-xl border border-emerald-500/30 bg-[#090E17] flex items-center justify-center p-4 overflow-hidden shadow-inner">
                  <div ref={optimizedContainerRef} className="w-full h-full flex items-center justify-center pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Synchronized Playback Bar */}
            <div className="p-3 rounded-xl bg-card border border-border flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{isPlaying ? 'Pause Players' : 'Play Players'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="p-1.5 rounded-lg bg-secondary hover:bg-muted text-foreground transition-colors"
                  title="Restart Synchronized Players"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Target Device Notice */}
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>Web SVG preview. Mobile runtimes (Android/iOS) should be tested on-device.</span>
              </div>
            </div>

            {/* Download again after comparing, without scrolling back up */}
            <div className="p-4 rounded-xl bg-card border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="font-semibold text-sm text-foreground block">Happy with the result?</span>
                <span className="text-muted-foreground block">
                  {formatBytes(optimizationResult.originalSize)} →{' '}
                  <span className="text-emerald-500 font-semibold">{formatBytes(optimizationResult.optimizedSize)}</span> as JSON
                  {dotLottieSizes && (
                    <>
                      {' · '}
                      <span className="text-emerald-500 font-semibold">{formatBytes(dotLottieSizes.optimized)}</span> as .lottie
                    </>
                  )}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5" /> Download .json
                </button>
                <button
                  type="button"
                  onClick={handleDownloadDotLottie}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold transition-colors shadow-2xs"
                  title="Download compressed dotLottie (.lottie) archive"
                >
                  <Download className="w-3.5 h-3.5" /> Download .lottie
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}

/** "−23.4%" in green when smaller, "+1.2%" in amber when larger, "0%" otherwise. */
function SavingsBadge({ percent }: { percent: number }) {
  const smaller = percent > 0;
  const larger = percent < 0;
  return (
    <span
      className={`px-2 py-0.5 rounded-full border text-[11px] font-bold font-mono ${
        smaller
          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
          : larger
          ? 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400'
          : 'bg-muted border-border text-muted-foreground'
      }`}
    >
      {smaller ? `−${percent}%` : larger ? `+${Math.abs(percent)}%` : '0%'}
    </span>
  );
}

/** Before → after size of one format, with the change in percent. */
function SizeComparison({ label, before, after, percent }: { label: string; before: number; after: number; percent: number }) {
  return (
    <div className="space-y-0.5">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="flex items-baseline gap-2.5">
        <span className="text-xl font-extrabold text-foreground font-mono">{formatBytes(before)}</span>
        <span className="text-muted-foreground text-sm">→</span>
        <span className="text-xl font-extrabold text-emerald-500 font-mono">{formatBytes(after)}</span>
        <SavingsBadge percent={percent} />
      </div>
    </div>
  );
}

