'use client';

import React, { useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import ToolLayout from '@/components/layout/ToolLayout';
import { analytics } from '@/lib/analytics';
import { ANALYTICS_EVENTS } from '@/config/site';
import CodeEditor from '@/components/ui/CodeEditor';
import ErrorMessage from '@/components/ui/ErrorMessage';
import CopyButton from '@/components/ui/CopyButton';
import { validateLottie } from '@/lib/lottie/validator';
import { EMPTY_ANIMATION } from '@/lib/lottie/samples';
import { useLottieSamples } from '@/hooks/useLottieSamples';
import { sendToJsonFormatter } from '@/lib/staticHandoff';
import { setCrossToolData } from '@/lib/crossToolData';
import { useCrossToolData } from '@/hooks/useCrossToolData';
import { extractLottieFromFile, uint8ArrayToBase64 } from '@/lib/lottie/dotLottie';
import { diagnoseLottie } from '@/lib/lottie/fixer';
import { looksLikeZip } from '@/lib/lottie/zipInspect';
import { useFileDrop } from '@/hooks/useFileDrop';
import DropOverlay from '@/components/ui/DropOverlay';
import type { ValidationIssue } from '@/lib/lottie/types';
import {
  CheckCircle2,
  AlertCircle,
  Upload,
  Sparkles,
  Film,
  Braces,
  Filter,
  Gauge,
  Wrench,
} from 'lucide-react';

type FilterSeverity = 'all' | 'error' | 'warning' | 'info';

/** A .lottie whose zip container stops it loading on Android (see Lottie Fixer) */
interface AndroidBlocker {
  fileName: string;
  title: string;
  base64: string;
}

export default function LottieValidatorClient() {
  const router = useRouter();
  const [rawJson, setRawJson] = useState<string>(() => JSON.stringify(EMPTY_ANIMATION, null, 2));
  const [filter, setFilter] = useState<FilterSeverity>('all');
  const [fileError, setFileError] = useState<string | null>(null);
  const [androidBlocker, setAndroidBlocker] = useState<AndroidBlocker | null>(null);

  const { samples: LOTTIE_SAMPLES, activeSampleId, selectSample, markUserContent } = useLottieSamples(
    (_sample, loaded) => {
      setRawJson(loaded.rawJson);
      setFileError(null);
      setAndroidBlocker(null);
    },
    (message) => setFileError(message)
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Read incoming cross-tool data on mount
  useCrossToolData<{ lottieJson: string }>('lottie-validator', ({ lottieJson }) => {
    setRawJson(lottieJson);
    markUserContent();
  });

  const handleNavigateToPlayer = () => {
    setCrossToolData('lottie-player', { lottieJson: rawJson });
    router.push('/lottie-player');
  };

  const handleNavigateToOptimizer = () => {
    setCrossToolData('lottie-optimizer', { lottieJson: rawJson });
    router.push('/lottie-optimizer');
  };

  // The JSON Formatter is a static page: it reads its input from localStorage (src/lib/staticHandoff.ts).
  const handleNavigateToFormatter = () => {
    if (!sendToJsonFormatter(rawJson)) {
      setFileError('This animation is too large to open in the JSON Formatter. Download it and open the file there.');
    }
  };

  // Compute validation result reactively
  const { validationResult, jsonError } = useMemo(() => {
    if (!rawJson.trim()) {
      return {
        jsonError: null,
        validationResult: {
          valid: false,
          hasErrors: true,
          hasWarnings: false,
          errorCount: 1,
          warningCount: 0,
          infoCount: 0,
          issues: [
            {
              id: 'empty',
              severity: 'error',
              category: 'schema',
              title: 'Empty JSON Payload',
              message: 'Please paste or upload a Lottie JSON file to begin validation.',
            } as ValidationIssue,
          ],
        },
      };
    }

    try {
      const parsed = JSON.parse(rawJson);
      return {
        jsonError: null,
        validationResult: validateLottie(parsed),
      };
    } catch (err) {
      const msg = (err as Error).message;
      return {
        jsonError: msg,
        validationResult: {
          valid: false,
          hasErrors: true,
          hasWarnings: false,
          errorCount: 1,
          warningCount: 0,
          infoCount: 0,
          issues: [
            {
              id: 'syntax-error',
              severity: 'error',
              category: 'schema',
              title: 'JSON Syntax Error',
              message: `Could not parse JSON: ${msg}`,
              suggestion: 'Use the Bharat Dev Tools JSON Formatter & Repair tool to fix syntax errors.',
            } as ValidationIssue,
          ],
        },
      };
    }
  }, [rawJson]);

  const filteredIssues = useMemo(() => {
    if (filter === 'all') return validationResult.issues;
    return validationResult.issues.filter((i) => i.severity === filter);
  }, [filter, validationResult.issues]);

  async function loadFile(file: File) {

    // .lottie archives: check the zip container itself, which the JSON checks below can't see
    let androidBlocker: AndroidBlocker | null = null;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (looksLikeZip(bytes)) {
        const blockers = diagnoseLottie(bytes, file.name).issues.filter(
          (i) => i.group === 'container' && i.severity === 'error' && i.platforms.includes('android')
        );
        if (blockers.length > 0) {
          androidBlocker = { fileName: file.name, title: blockers[0].title, base64: uint8ArrayToBase64(bytes) };
        }
      }
    } catch {
      // The JSON validation below still runs
    }
    setAndroidBlocker(androidBlocker);

    const res = await extractLottieFromFile(file);
    if (!res.success || !res.rawJson) {
      setFileError(res.error || 'Failed to parse animation file.');
      return;
    }

    setRawJson(res.rawJson);
    markUserContent();
    setFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    const result = validateLottie(JSON.parse(res.rawJson));
    analytics.track(ANALYTICS_EVENTS.VALIDATE_LOTTIE, {
      format: file.name.toLowerCase().endsWith('.lottie') ? 'lottie' : 'json',
      errors: result.issues.filter((i) => i.severity === 'error').length,
      warnings: result.issues.filter((i) => i.severity === 'warning').length,
      android_blocker: androidBlocker ? 1 : 0,
    });
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void loadFile(file);
  };

  const dragging = useFileDrop((files) => void loadFile(files[0]));

  const handleOpenFixer = () => {
    if (!androidBlocker) return;
    setCrossToolData('lottie-fixer', { fileName: androidBlocker.fileName, base64: androidBlocker.base64 });
    router.push('/lottie-fixer');
  };

  const handleSampleSelect = (id: string) => selectSample(id);

  return (
    <ToolLayout toolId="lottie-validator">
      <DropOverlay active={dragging} label="Drop a .json or .lottie animation to validate" />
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

          {/* Upload Button */}
          <div className="flex items-center gap-2">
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
            <CopyButton text={rawJson} label="Copy JSON" />
          </div>
        </div>

        {(jsonError || fileError) && (
          <ErrorMessage message={fileError || `JSON Parse Error: ${jsonError}`} />
        )}

        {androidBlocker && (
          <div
            role="alert"
            className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3 text-sm">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-700 dark:text-red-300">
                  This .lottie will fail on Android: {androidBlocker.title}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  The animation JSON below is valid, but the file around it can&apos;t be opened by lottie-android or
                  lottie-react-native (&quot;Unable to parse composition&quot;). The Lottie Fixer re-packs it without changing the animation.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleOpenFixer}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors shrink-0"
            >
              <Wrench className="w-3.5 h-3.5" /> Fix it in Lottie Fixer
            </button>
          </div>
        )}

        {/* Status Summary Banner */}
        <div
          className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors ${
            validationResult.valid
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-100'
              : 'bg-red-500/10 border-red-500/30 text-red-950 dark:text-red-100'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`p-3 rounded-xl shrink-0 ${
                validationResult.valid
                  ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                  : 'bg-red-500/20 text-red-600 dark:text-red-400'
              }`}
            >
              {validationResult.valid ? (
                <CheckCircle2 className="w-7 h-7" />
              ) : (
                <AlertCircle className="w-7 h-7" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {validationResult.valid
                  ? 'Valid Lottie Animation'
                  : `${validationResult.errorCount} Critical Structural Issue(s) Found`}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {validationResult.valid
                  ? 'The animation meets core Bodymovin schema specifications with no critical hierarchy or reference errors.'
                  : 'Critical errors may cause lottie-web or native mobile renderers to fail or crash.'}
              </p>
            </div>
          </div>

          {/* Issue Counter Chips */}
          <div className="flex items-center gap-2 self-stretch sm:self-auto shrink-0">
            <div className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-card border border-border text-center">
              <span className="text-[10px] text-muted-foreground block uppercase font-medium">Errors</span>
              <span className={`text-base font-bold ${validationResult.errorCount > 0 ? 'text-red-500' : 'text-foreground'}`}>
                {validationResult.errorCount}
              </span>
            </div>
            <div className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-card border border-border text-center">
              <span className="text-[10px] text-muted-foreground block uppercase font-medium">Warnings</span>
              <span className={`text-base font-bold ${validationResult.warningCount > 0 ? 'text-amber-500' : 'text-foreground'}`}>
                {validationResult.warningCount}
              </span>
            </div>
            <div className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-card border border-border text-center">
              <span className="text-[10px] text-muted-foreground block uppercase font-medium">Advisories</span>
              <span className="text-base font-bold text-foreground">
                {validationResult.infoCount}
              </span>
            </div>
          </div>
        </div>

        {/* Main Grid: Code Editor on Left, Detailed Issue Report on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Raw JSON Code Input (5 Cols) */}
          <div className="lg:col-span-5">
            <CodeEditor
              title="Animation JSON"
              language="json"
              value={rawJson}
              onChange={(val) => {
                setRawJson(val);
                markUserContent();
              }}
              placeholder="Paste Lottie JSON payload here..."
              height={540}
            />
          </div>

          {/* Right Column: Filterable Issues Feed (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Filter Tabs */}
            <div className="flex items-center justify-between gap-2 p-1.5 rounded-xl bg-card border border-border text-xs">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                    filter === 'all'
                      ? 'bg-primary text-primary-foreground shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  All ({validationResult.issues.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('error')}
                  className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                    filter === 'error'
                      ? 'bg-red-500 text-white shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Errors ({validationResult.errorCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('warning')}
                  className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                    filter === 'warning'
                      ? 'bg-amber-500 text-white shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Warnings ({validationResult.warningCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('info')}
                  className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                    filter === 'info'
                      ? 'bg-blue-500 text-white shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Advisories ({validationResult.infoCount})
                </button>
              </div>

              <span className="text-[11px] text-muted-foreground hidden sm:inline flex items-center gap-1">
                <Filter className="w-3 h-3" /> Filtered
              </span>
            </div>

            {/* Issues List Feed */}
            <div className="space-y-3">
              {filteredIssues.length === 0 ? (
                <div className="p-8 rounded-xl bg-card border border-border text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                  <p className="text-sm font-semibold text-foreground">
                    No issues found in this category!
                  </p>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                    The animation passed all structural, parent hierarchy, and asset checks cleanly.
                  </p>
                </div>
              ) : (
                filteredIssues.map((issue) => (
                  <div
                    key={issue.id}
                    className="p-4 rounded-xl bg-card border border-border space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {issue.severity === 'error' && (
                          <span className="px-2 py-0.5 rounded-md bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 font-bold uppercase text-[10px]">
                            Error
                          </span>
                        )}
                        {issue.severity === 'warning' && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 font-bold uppercase text-[10px]">
                            Warning
                          </span>
                        )}
                        {issue.severity === 'info' && (
                          <span className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 font-bold uppercase text-[10px]">
                            Advisory
                          </span>
                        )}
                        <span className="font-semibold text-foreground text-sm">
                          {issue.title}
                        </span>
                      </div>

                      <span className="px-2 py-0.5 rounded bg-secondary text-muted-foreground text-[10px] font-mono shrink-0">
                        {issue.category}
                      </span>
                    </div>

                    <p className="text-muted-foreground text-xs leading-relaxed">
                      {issue.message}
                    </p>

                    {issue.location && (
                      <div className="text-[11px] font-mono text-muted-foreground bg-secondary/50 px-2 py-1 rounded">
                        Location: <span className="text-foreground">{issue.location}</span>
                      </div>
                    )}

                    {issue.suggestion && (
                      <div className="flex items-start gap-1.5 p-2 rounded-lg bg-primary/5 border border-primary/10 text-primary text-[11px]">
                        <span className="font-bold shrink-0">Suggestion:</span>
                        <span>{issue.suggestion}</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Quick Action Workflows */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleNavigateToPlayer}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-foreground text-xs font-medium transition-colors border border-border"
              >
                <Film className="w-3.5 h-3.5 text-primary" /> Open in Studio
              </button>
              <button
                type="button"
                onClick={handleNavigateToOptimizer}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-foreground text-xs font-medium transition-colors border border-border"
              >
                <Gauge className="w-3.5 h-3.5 text-purple-500" /> Optimize Size
              </button>
              <button
                type="button"
                onClick={handleNavigateToFormatter}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-foreground text-xs font-medium transition-colors border border-border"
              >
                <Braces className="w-3.5 h-3.5 text-emerald-500" /> Fix in Formatter
              </button>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}

