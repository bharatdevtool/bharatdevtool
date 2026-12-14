'use client';

import { useEffect, useRef, useState } from 'react';
import { Music, Trash2, Upload, Loader2, Info, AlertTriangle, Crosshair } from 'lucide-react';
import type { LottieAnimation } from '@/lib/lottie/types';
import { addAudioToLottie, removeAudioFromLottie, listAudioTracks, externalAudioAssets } from '@/lib/lottie/audio';
import { prepareSound, AUDIO_QUALITY, type AudioQuality, type PreparedSound } from '@/lib/lottie/audioBrowser';
import { analytics } from '@/lib/analytics';
import { ANALYTICS_EVENTS } from '@/config/site';

export const SOUND_FILE = /\.(mp3|wav|ogg|oga|opus|aac|m4a|weba)$/i;
export function isSoundFile(file: File): boolean {
  return file.type.startsWith('audio/') || SOUND_FILE.test(file.name);
}

const MAX_SOUND_BYTES = 25 * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

const MIME_LABEL: Record<string, string> = {
  'audio/aac': 'AAC',
  'audio/mpeg': 'MP3',
  'audio/mp3': 'MP3',
  'audio/wav': 'WAV',
  'audio/x-wav': 'WAV',
  'audio/ogg': 'OGG',
  'audio/mp4': 'M4A',
  'audio/webm': 'WebM',
};
const mimeLabel = (m: string) => MIME_LABEL[m] ?? m.replace('audio/', '').toUpperCase();

const QUALITY_ORDER: AudioQuality[] = ['voice', 'standard', 'music', 'original'];

export default function LottieAudioPanel({
  animation,
  onChange,
  getCurrentFrame,
  incomingFile,
  onIncomingHandled,
}: {
  animation: LottieAnimation;
  onChange: (next: LottieAnimation) => void;
  getCurrentFrame: () => number;
  /** A sound file dropped on the page */
  incomingFile?: File | null;
  onIncomingHandled?: () => void;
}) {
  const fr = animation.fr || 30;
  const ip = animation.ip ?? 0;
  const op = animation.op ?? ip + 60;
  const animSeconds = Math.max(0, (op - ip) / fr);

  const tracks = listAudioTracks(animation);
  const missing = externalAudioAssets(animation);

  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<AudioQuality>('standard');
  const [trim, setTrim] = useState(true);
  const [startFrame, setStartFrame] = useState<number>(tracks[0]?.startFrame ?? ip);
  const [volume, setVolume] = useState<number>(tracks[0]?.volume ?? 100);
  const [prepared, setPrepared] = useState<PreparedSound | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Latest values for the async encode, which must apply to the animation as it is now
  const latest = useRef({ animation, startFrame, volume, onChange });
  useEffect(() => {
    latest.current = { animation, startFrame, volume, onChange };
  });
  const job = useRef(0);
  // Every change rebuilds the player, so slider and typing changes wait until the user pauses
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const later = (fn: () => void) => {
    if (pending.current) clearTimeout(pending.current);
    pending.current = setTimeout(fn, 300);
  };
  useEffect(() => () => {
    if (pending.current) clearTimeout(pending.current);
  }, []);

  const apply = (sound: PreparedSound, start: number, vol: number, name?: string) => {
    const next = addAudioToLottie(latest.current.animation, {
      dataUri: sound.dataUri,
      name: name || 'Audio',
      startFrame: start,
      volume: vol,
    });
    latest.current.onChange(next);
  };

  const encode = async (f: File, q: AudioQuality, doTrim: boolean) => {
    const mine = ++job.current;
    setBusy(true);
    setError(null);
    try {
      const startSec = Math.max(0, (latest.current.startFrame - ip) / fr);
      const room = Math.max(0.1, animSeconds - startSec);
      const sound = await prepareSound(f, { quality: q, maxSeconds: doTrim ? room : null });
      if (mine !== job.current) return;
      setPrepared(sound);
      apply(sound, latest.current.startFrame, latest.current.volume, f.name.replace(/\.[^.]+$/, ''));
      analytics.track(ANALYTICS_EVENTS.ADD_LOTTIE_AUDIO, {
        quality: q,
        encoded: sound.encoded ? 'aac' : 'original',
        trimmed: doTrim ? 'yes' : 'no',
      });
    } catch (e) {
      if (mine !== job.current) return;
      setError(e instanceof Error ? e.message : 'Could not read this sound file.');
    } finally {
      if (mine === job.current) setBusy(false);
    }
  };

  const pick = (f: File) => {
    if (!isSoundFile(f)) {
      setError('Choose a sound file: MP3, WAV, M4A, AAC or OGG.');
      return;
    }
    if (f.size > MAX_SOUND_BYTES) {
      setError('That sound file is larger than 25 MB.');
      return;
    }
    setFile(f);
    void encode(f, quality, trim);
  };

  // A sound dropped anywhere on the page
  useEffect(() => {
    if (!incomingFile) return;
    const t = setTimeout(() => {
      pick(incomingFile);
      onIncomingHandled?.();
    }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incomingFile]);

  const changeQuality = (q: AudioQuality) => {
    setQuality(q);
    if (file) void encode(file, q, trim);
  };
  const changeTrim = (t: boolean) => {
    setTrim(t);
    if (file) void encode(file, quality, t);
  };
  const changeStart = (frame: number) => {
    const f = Math.max(ip, Math.min(op - 1, Math.round(frame)));
    setStartFrame(f);
    latest.current.startFrame = f;
    // A later start leaves less room: re-trim; otherwise just move the layer
    later(() => {
      if (file && trim) void encode(file, quality, trim);
      else if (prepared) apply(prepared, f, latest.current.volume, file?.name.replace(/\.[^.]+$/, ''));
    });
  };
  const changeVolume = (v: number) => {
    setVolume(v);
    latest.current.volume = v;
    if (prepared) later(() => apply(prepared, latest.current.startFrame, v, file?.name.replace(/\.[^.]+$/, '')));
  };

  const removeAll = () => {
    job.current++;
    if (pending.current) clearTimeout(pending.current);
    setBusy(false);
    setFile(null);
    setPrepared(null);
    onChange(removeAudioFromLottie(animation));
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Current sound */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Sound in this animation</span>
          {(tracks.length > 0 || missing.length > 0) && (
            <button
              type="button"
              onClick={removeAll}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-destructive hover:bg-destructive/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Remove sound
            </button>
          )}
        </div>
        {tracks.length === 0 && missing.length === 0 && <p className="text-muted-foreground">No sound yet. Add one below.</p>}
        {tracks.map((t, i) => (
          <div key={`${t.assetId}-${i}`} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-secondary/40 border border-border">
            <span className="flex items-center gap-2 min-w-0">
              <Music className="w-3.5 h-3.5 text-pink-500 shrink-0" />
              <span className="font-medium text-foreground truncate">{t.layerName}</span>
            </span>
            <span className="font-mono text-muted-foreground shrink-0">
              {t.embedded ? `${mimeLabel(t.mime)} · ${formatBytes(t.bytes)}` : 'file not inside'} · frame {t.startFrame} · {t.volume}%
            </span>
          </div>
        ))}
        {missing.length > 0 && (
          <p className="flex items-start gap-1.5 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400">
            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>
              This JSON only names {missing.length === 1 ? 'a sound file' : `${missing.length} sound files`} (
              {missing.map((m) => m.p).join(', ')}) that {missing.length === 1 ? 'is' : 'are'} not inside it, so nothing can play.
              Open the .lottie file instead, or add the sound again below to embed it.
            </span>
          </p>
        )}
      </div>

      {/* Add / replace */}
      <div className="space-y-3 p-3 rounded-xl border border-border bg-card">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.opus"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) pick(f);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-60"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            {tracks.length > 0 ? 'Replace sound' : 'Add sound'} (MP3, WAV, M4A)
          </button>
          <span className="text-muted-foreground">or drop a sound file on the page</span>
        </div>

        {prepared && file && (
          <p className="font-mono text-[11px] text-foreground">
            {file.name}: {formatBytes(prepared.originalBytes)} → <span className="text-emerald-500 font-semibold">{formatBytes(prepared.bytes)}</span>{' '}
            {mimeLabel(prepared.mime)}
            {prepared.encoded && prepared.duration < prepared.originalDuration - 0.05
              ? ` · trimmed ${prepared.originalDuration.toFixed(1)} s → ${prepared.duration.toFixed(1)} s`
              : ` · ${prepared.originalDuration.toFixed(1)} s`}
          </p>
        )}
        {prepared?.note && <p className="text-[11px] text-amber-600 dark:text-amber-400">{prepared.note}</p>}
        {error && <p className="text-[11px] text-destructive">{error}</p>}

        <div className="space-y-1.5">
          <span className="font-medium text-foreground block">Compression</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {QUALITY_ORDER.map((q) => {
              const info = q === 'original' ? { label: 'Keep original', hint: 'No re-encoding' } : AUDIO_QUALITY[q];
              return (
                <button
                  key={q}
                  type="button"
                  onClick={() => changeQuality(q)}
                  disabled={busy}
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    quality === q ? 'bg-primary/10 border-primary text-primary' : 'bg-secondary/40 border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <span className="block font-semibold">{info.label}</span>
                  <span className="block text-[10px] opacity-80">{info.hint}</span>
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-start gap-2 cursor-pointer">
          <input type="checkbox" checked={trim} onChange={(e) => changeTrim(e.target.checked)} className="mt-0.5 accent-primary" />
          <span>
            <span className="font-medium text-foreground">Cut the sound at the end of the animation</span>
            <span className="block text-[11px] text-muted-foreground">
              The animation is {animSeconds.toFixed(1)} s long. Sound after that never plays, so it is dropped (needs compression on).
            </span>
          </span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="font-medium text-foreground block">Start at frame</span>
            <span className="flex items-center gap-1.5">
              <input
                type="number"
                min={ip}
                max={op - 1}
                value={startFrame}
                onChange={(e) => changeStart(Number(e.target.value))}
                className="w-24 px-2 py-1.5 rounded-lg bg-background border border-border font-mono"
              />
              <button
                type="button"
                onClick={() => changeStart(getCurrentFrame())}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-secondary border border-border hover:bg-muted transition-colors"
                title="Start the sound at the frame shown in the player"
              >
                <Crosshair className="w-3.5 h-3.5" /> Current frame
              </button>
            </span>
            <span className="block text-[11px] text-muted-foreground">{((startFrame - ip) / fr).toFixed(2)} s after the start</span>
          </label>
          <label className="space-y-1">
            <span className="font-medium text-foreground block">Volume: {volume}%</span>
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => changeVolume(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </label>
        </div>
      </div>

      <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground leading-relaxed">
        <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-blue-500" />
        <span>
          Sound plays in web players that support Lottie audio (lottie-web with an audio handler, like this page). The Android and iOS
          Lottie libraries ignore audio layers: play the sound from your app there. Browsers start sound only after a click on the page.
        </span>
      </p>
    </div>
  );
}
