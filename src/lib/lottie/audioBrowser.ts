// src/lib/lottie/audioBrowser.ts — Browser-only: turn a sound file into a compact
// data:audio URI for a Lottie. Decodes with Web Audio, trims to the animation length,
// mixes down, and encodes AAC with WebCodecs (no library, nothing uploaded).

import { uint8ArrayToBase64 } from './dotLottie';

export type AudioQuality = 'voice' | 'standard' | 'music' | 'original';

export const AUDIO_QUALITY: Record<Exclude<AudioQuality, 'original'>, { label: string; hint: string; bitrate: number; channels: 1 | 2 }> = {
  voice: { label: 'Small', hint: '48 kbps mono · clicks, voice', bitrate: 48_000, channels: 1 },
  standard: { label: 'Standard', hint: '64 kbps mono · most sounds', bitrate: 64_000, channels: 1 },
  music: { label: 'Music', hint: '128 kbps stereo · music', bitrate: 128_000, channels: 2 },
};

export interface PreparedSound {
  dataUri: string;
  mime: string;
  bytes: number;
  originalBytes: number;
  /** Seconds of sound kept */
  duration: number;
  originalDuration: number;
  /** True when re-encoded to AAC; false when the original file is embedded as it is */
  encoded: boolean;
  /** Why the original was kept, when compression was asked for */
  note?: string;
}

const SAMPLE_RATE_INDEX: Record<number, number> = {
  96000: 0, 88200: 1, 64000: 2, 48000: 3, 44100: 4, 32000: 5, 24000: 6, 22050: 7, 16000: 8, 12000: 9, 11025: 10, 8000: 11,
};

/** 7-byte ADTS header for one raw AAC-LC frame, so the frames play as a plain .aac file. */
export function adtsHeader(payloadLength: number, sampleRate: number, channels: number): Uint8Array {
  const sfi = SAMPLE_RATE_INDEX[sampleRate];
  if (sfi === undefined) throw new Error(`Unsupported AAC sample rate ${sampleRate}`);
  const len = payloadLength + 7;
  const profile = 1; // AAC LC (object type 2) − 1
  return new Uint8Array([
    0xff,
    0xf1, // MPEG-4, layer 0, no CRC
    (profile << 6) | (sfi << 2) | ((channels >> 2) & 1),
    ((channels & 3) << 6) | ((len >> 11) & 3),
    (len >> 3) & 0xff,
    ((len & 7) << 5) | 0x1f,
    0xfc,
  ]);
}

const MIME_BY_EXT: Record<string, string> = {
  mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg',
  aac: 'audio/aac', m4a: 'audio/mp4', weba: 'audio/webm', webm: 'audio/webm',
};

export function soundMime(file: { name: string; type: string }): string {
  if (file.type.startsWith('audio/')) return file.type;
  return MIME_BY_EXT[file.name.split('.').pop()?.toLowerCase() ?? ''] ?? 'audio/mpeg';
}

function aacConfig(sampleRate: number, channels: number, bitrate: number): AudioEncoderConfig {
  return { codec: 'mp4a.40.2', sampleRate, numberOfChannels: channels, bitrate };
}

/** Whether this browser can encode AAC (Chrome, Edge, Safari; not Firefox). */
export async function canEncodeAac(): Promise<boolean> {
  if (typeof AudioEncoder === 'undefined') return false;
  try {
    const res = await AudioEncoder.isConfigSupported(aacConfig(44100, 1, 64_000));
    return !!res.supported;
  } catch {
    return false;
  }
}

async function decode(bytes: ArrayBuffer): Promise<AudioBuffer> {
  const Ctx = window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  const ctx = new Ctx(1, 1, 44100);
  return ctx.decodeAudioData(bytes.slice(0));
}

/** Resample to `sampleRate`, mix to `channels`, keep the first `seconds`, fade the cut edge. */
async function render(buffer: AudioBuffer, sampleRate: number, channels: number, seconds: number): Promise<AudioBuffer> {
  const length = Math.max(1, Math.ceil(seconds * sampleRate));
  const ctx = new OfflineAudioContext(channels, length, sampleRate);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const gain = ctx.createGain();
  src.connect(gain).connect(ctx.destination);
  if (seconds < buffer.duration - 0.01) {
    const fade = Math.min(0.03, seconds / 4); // avoid a click where the sound is cut
    gain.gain.setValueAtTime(1, Math.max(0, seconds - fade));
    gain.gain.linearRampToValueAtTime(0, seconds);
  }
  src.start(0);
  return ctx.startRendering();
}

async function encodeAac(pcm: AudioBuffer, bitrate: number): Promise<Uint8Array> {
  const { sampleRate, numberOfChannels: channels, length } = pcm;
  const parts: Uint8Array[] = [];
  let failure: unknown = null;
  const encoder = new AudioEncoder({
    output: (chunk) => {
      const payload = new Uint8Array(chunk.byteLength);
      chunk.copyTo(payload);
      parts.push(adtsHeader(payload.byteLength, sampleRate, channels), payload);
    },
    error: (e) => {
      failure = e;
    },
  });
  encoder.configure(aacConfig(sampleRate, channels, bitrate));

  const block = 4096;
  for (let offset = 0; offset < length; offset += block) {
    const frames = Math.min(block, length - offset);
    const planar = new Float32Array(frames * channels);
    for (let c = 0; c < channels; c++) planar.set(pcm.getChannelData(c).subarray(offset, offset + frames), c * frames);
    const data = new AudioData({
      format: 'f32-planar',
      sampleRate,
      numberOfFrames: frames,
      numberOfChannels: channels,
      timestamp: Math.round((offset / sampleRate) * 1_000_000),
      data: planar,
    });
    encoder.encode(data);
    data.close();
  }
  await encoder.flush();
  encoder.close();
  if (failure) throw failure;

  const total = parts.reduce((n, p) => n + p.byteLength, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const p of parts) {
    out.set(p, pos);
    pos += p.byteLength;
  }
  return out;
}

/**
 * Prepares a sound for embedding. With a quality other than 'original' it is
 * trimmed to `maxSeconds` (when given) and re-encoded as AAC; when the browser
 * cannot encode AAC, or the result would be larger, the original file is kept.
 */
export async function prepareSound(
  file: File,
  options: { quality: AudioQuality; maxSeconds?: number | null }
): Promise<PreparedSound> {
  const raw = await file.arrayBuffer();
  const mime = soundMime(file);
  const asIs = (note?: string, duration = 0): PreparedSound => ({
    dataUri: `data:${mime};base64,${uint8ArrayToBase64(new Uint8Array(raw))}`,
    mime,
    bytes: raw.byteLength,
    originalBytes: raw.byteLength,
    duration,
    originalDuration: duration,
    encoded: false,
    note,
  });

  let decoded: AudioBuffer;
  try {
    decoded = await decode(raw);
  } catch {
    throw new Error('This browser cannot read that sound file. Try an MP3, WAV or M4A.');
  }
  const originalDuration = decoded.duration;
  if (options.quality === 'original') return asIs(undefined, originalDuration);
  if (!(await canEncodeAac())) {
    return asIs('This browser cannot compress audio (Firefox), so the original file is used. Chrome, Edge or Safari can make it smaller.', originalDuration);
  }

  const preset = AUDIO_QUALITY[options.quality];
  const seconds = options.maxSeconds && options.maxSeconds > 0 ? Math.min(originalDuration, options.maxSeconds) : originalDuration;
  const sampleRate = decoded.sampleRate === 48000 ? 48000 : 44100;
  const channels = Math.min(preset.channels, Math.max(1, decoded.numberOfChannels)) as 1 | 2;

  try {
    const pcm = await render(decoded, sampleRate, channels, seconds);
    const aac = await encodeAac(pcm, preset.bitrate);
    if (aac.byteLength === 0) throw new Error('empty');
    if (aac.byteLength >= raw.byteLength && seconds >= originalDuration - 0.01) {
      return asIs('The original file is already smaller than the compressed version, so it is used as it is.', originalDuration);
    }
    return {
      dataUri: `data:audio/aac;base64,${uint8ArrayToBase64(aac)}`,
      mime: 'audio/aac',
      bytes: aac.byteLength,
      originalBytes: raw.byteLength,
      duration: seconds,
      originalDuration,
      encoded: true,
    };
  } catch {
    return asIs('Compressing this sound failed in this browser, so the original file is used.', originalDuration);
  }
}
