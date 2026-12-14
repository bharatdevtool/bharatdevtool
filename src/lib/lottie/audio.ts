// src/lib/lottie/audio.ts — Audio in Lottie: detection, playback adapter for lottie-web,
// and adding / removing a sound track (an audio asset + an audio layer, ty: 6).

import type { AnimationConfig } from 'lottie-web';
import type { LottieAnimation, LottieAsset, LottieLayer } from './types';

/** lottie-web's typings declare the audio player methods without arguments. */
export type LottieAudioFactory = NonNullable<AnimationConfig['audioFactory']>;

const AUDIO_EXT = /\.(mp3|wav|ogg|oga|aac|m4a|opus|weba)$/i;

/** True for an asset that holds or points at a sound file. */
export function isAudioAsset(asset: LottieAsset | undefined): boolean {
  if (!asset || typeof asset.p !== 'string') return false;
  const p = asset.p.toLowerCase();
  return p.startsWith('data:audio/') || AUDIO_EXT.test(p);
}

/**
 * Checks whether an animation contains audio layers (ty: 6) or audio assets.
 */
export function hasLottieAudio(animation: LottieAnimation): boolean {
  if (!animation || typeof animation !== 'object') return false;
  if (Array.isArray(animation.layers) && animation.layers.some((l) => l.ty === 6)) return true;
  if (!Array.isArray(animation.assets)) return false;
  return animation.assets.some(
    (asset) => isAudioAsset(asset) || (Array.isArray(asset.layers) && asset.layers.some((l) => l.ty === 6))
  );
}

export interface LottieAudioTrack {
  assetId: string;
  layerName: string;
  /** Sound is inside the file (a data: URI). False = the JSON only names a file next to it. */
  embedded: boolean;
  /** e.g. audio/mpeg; empty for external files */
  mime: string;
  /** Decoded size of an embedded sound, in bytes */
  bytes: number;
  startFrame: number;
  /** 0–100 (lottie-web reads `au.lv` as a percentage) */
  volume: number;
}

/** Byte size of the data in a base64 data: URI. */
export function dataUriByteSize(uri: string): number {
  const comma = uri.indexOf(',');
  if (comma < 0) return 0;
  const b64 = uri.slice(comma + 1).replace(/\s/g, '');
  const pad = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((b64.length * 3) / 4) - pad);
}

function layerVolume(layer: LottieLayer): number {
  const lv = (layer.au as { lv?: { k?: unknown } } | undefined)?.lv?.k;
  const v = Array.isArray(lv) ? lv[0] : lv;
  return typeof v === 'number' && Number.isFinite(v) ? v : 100;
}

/** The sound tracks of the root composition (audio layers and the assets they play). */
export function listAudioTracks(animation: LottieAnimation): LottieAudioTrack[] {
  const assets = Array.isArray(animation.assets) ? animation.assets : [];
  const layers = Array.isArray(animation.layers) ? animation.layers : [];
  return layers
    .filter((l) => l.ty === 6)
    .map((layer) => {
      const asset = assets.find((a) => a.id === layer.refId);
      const p = asset?.p ?? '';
      const embedded = p.startsWith('data:');
      return {
        assetId: layer.refId ?? '',
        layerName: layer.nm || 'Audio',
        embedded,
        mime: embedded ? p.slice(5, p.indexOf(';') > 0 ? p.indexOf(';') : p.indexOf(',')) : '',
        bytes: embedded ? dataUriByteSize(p) : 0,
        startFrame: typeof layer.st === 'number' ? layer.st : layer.ip ?? 0,
        volume: layerVolume(layer),
      };
    });
}

/** Audio assets the JSON only names (e.g. "audio/aud_0.mp3"): they cannot play from the JSON alone. */
export function externalAudioAssets(animation: LottieAnimation): LottieAsset[] {
  return (animation.assets ?? []).filter((a) => isAudioAsset(a) && !String(a.p).startsWith('data:'));
}

/** Removes every root audio layer and every audio asset. */
export function removeAudioFromLottie(animation: LottieAnimation): LottieAnimation {
  const clone: LottieAnimation = JSON.parse(JSON.stringify(animation));
  const audioIds = new Set(
    (clone.layers ?? []).filter((l) => l.ty === 6 && l.refId).map((l) => l.refId as string)
  );
  clone.layers = (clone.layers ?? []).filter((l) => l.ty !== 6);
  if (Array.isArray(clone.assets)) {
    clone.assets = clone.assets.filter((a) => !isAudioAsset(a) && !audioIds.has(a.id));
  }
  return clone;
}

export interface AddAudioOptions {
  /** data:audio/…;base64,… */
  dataUri: string;
  /** Layer name shown in editors */
  name?: string;
  /** Frame (in the animation's frame rate) where the sound starts. Default: the first frame. */
  startFrame?: number;
  /** 0–100. Default 100. */
  volume?: number;
  /** Remove existing sound first. Default true. */
  replace?: boolean;
}

/**
 * Embeds a sound in a Lottie: an asset holding the sound as a data URI and an
 * audio layer (ty: 6) that plays it from `startFrame` to the end of the animation.
 * lottie-web plays it when the page passes an audio factory (or Howler is loaded).
 */
export function addAudioToLottie(animation: LottieAnimation, options: AddAudioOptions): LottieAnimation {
  if (!/^data:audio\/[^;,]+;base64,/i.test(options.dataUri)) {
    throw new Error('The sound must be a base64 data:audio/… URI.');
  }
  const base = options.replace === false ? JSON.parse(JSON.stringify(animation)) : removeAudioFromLottie(animation);
  const clone = base as LottieAnimation;
  const ip = typeof clone.ip === 'number' ? clone.ip : 0;
  const op = typeof clone.op === 'number' ? clone.op : ip + 60;
  const start = Math.max(ip, Math.min(op - 1, Math.round(options.startFrame ?? ip)));
  const volume = Math.max(0, Math.min(100, Math.round(options.volume ?? 100)));

  const assets = Array.isArray(clone.assets) ? clone.assets : [];
  const taken = new Set(assets.map((a) => a.id));
  let n = 0;
  while (taken.has(`audio_${n}`)) n++;
  const id = `audio_${n}`;
  clone.assets = [...assets, { id, u: '', p: options.dataUri, e: 1 }];

  const layers = Array.isArray(clone.layers) ? clone.layers : [];
  const maxInd = layers.reduce((m, l) => (typeof l.ind === 'number' && l.ind > m ? l.ind : m), 0);
  const layer: LottieLayer = {
    ddd: 0,
    ind: maxInd + 1,
    ty: 6,
    nm: options.name || 'Audio',
    refId: id,
    sr: 1,
    ip: start,
    op,
    st: start,
    au: { lv: { a: 0, k: [volume, volume], ix: 1 } },
  };
  clone.layers = [...layers, layer];
  return clone;
}

/** What lottie-web's AudioController expects from each sound it creates. */
export interface LottieAudioPlayer {
  play(): void;
  pause(): void;
  stop(): void;
  /** With a time: jump there (seconds). Without: return the current time. */
  seek(seconds?: number): number | void;
  playing(): boolean;
  rate(rateValue: number): void;
  setVolume(val: number): void;
  volume(val: number): void;
}

/**
 * Creates an audioFactory for lottie-web's AudioController using plain HTML5 Audio
 * (no Howler / CDN). `onBlocked` fires when the browser refuses to start sound
 * before the user has clicked on the page (autoplay policy).
 */
export function createBrowserAudioFactory(
  getIsMuted: () => boolean = () => false,
  getVolume: () => number = () => 1,
  onBlocked?: () => void
) {
  return function (assetPath: string): LottieAudioPlayer {
    let audio: HTMLAudioElement | null = null;
    if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
      try {
        audio = new Audio(assetPath);
        audio.preload = 'auto';
      } catch {
        audio = null; // unsupported format
      }
    }
    // lottie-web calls play() once and then only seek()s: remember that playback is wanted,
    // so a seek after the sound ended (the animation looped) starts it again.
    let wanted = false;
    let level = 1; // layer volume × player volume, as set by lottie-web

    const applyVolume = () => {
      if (!audio) return;
      audio.volume = getIsMuted() ? 0 : Math.max(0, Math.min(1, level * getVolume()));
    };
    const start = () => {
      if (!audio) return;
      applyVolume();
      audio.play().catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'NotAllowedError') onBlocked?.();
      });
    };

    return {
      play() {
        wanted = true;
        start();
      },
      pause() {
        wanted = false;
        audio?.pause();
      },
      stop() {
        wanted = false;
        if (!audio) return;
        audio.pause();
        audio.currentTime = 0;
      },
      seek(seconds?: number) {
        if (!audio) return 0;
        if (seconds === undefined) return audio.currentTime;
        if (!Number.isFinite(seconds)) return;
        const t = Math.max(0, seconds);
        audio.currentTime = t;
        const duration = Number.isFinite(audio.duration) ? audio.duration : Infinity;
        if (wanted && audio.paused && t < duration) start();
      },
      playing() {
        return audio ? !audio.paused : false;
      },
      rate(rateValue: number) {
        if (!audio || !Number.isFinite(rateValue) || rateValue <= 0) return;
        audio.playbackRate = rateValue;
      },
      setVolume(val: number) {
        if (!Number.isFinite(val)) return;
        level = val;
        applyVolume();
      },
      volume(val: number) {
        if (!Number.isFinite(val)) return;
        level = val;
        applyVolume();
      },
    };
  };
}

const SILENT: LottieAudioPlayer = {
  play() {},
  pause() {},
  stop() {},
  seek() {
    return 0;
  },
  playing() {
    return false;
  },
  rate() {},
  setVolume() {},
  volume() {},
};

/**
 * For previews that must stay quiet (side-by-side players, thumbnails). Without an
 * audio factory lottie-web uses a stand-in that has no volume() method and throws on
 * the first frame of any animation with an audio layer.
 */
export const silentAudioFactory = ((): LottieAudioPlayer => SILENT) as unknown as LottieAudioFactory;
