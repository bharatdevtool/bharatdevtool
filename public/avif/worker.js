// AVIF encoder worker (module worker). Browsers can show AVIF but not save it,
// so images are encoded here with libavif compiled to WebAssembly. Nothing leaves the page.
// Message in:  { id, width, height, data: ArrayBuffer (RGBA), quality: 0–1 }
// Message out: { id, ok: true, bytes: ArrayBuffer } or { id, ok: false, error }
import factory from './avif_enc.js';

// jSquash defaults (encode.js / meta.js of @jsquash/avif 2.1.1)
const DEFAULTS = {
  quality: 50,
  qualityAlpha: -1,
  denoiseLevel: 0,
  tileColsLog2: 0,
  tileRowsLog2: 0,
  speed: 6,
  subsample: 1,
  chromaDeltaQ: false,
  sharpness: 0,
  tune: 0,
  enableSharpYUV: false,
  bitDepth: 8,
  lossless: false,
};

let modulePromise = null;

// AVIF's quality scale runs lower than JPEG/WebP for the same look:
// WebP 80 looks about like AVIF 60.
function avifQuality(q) {
  return Math.max(1, Math.min(100, Math.round(q * 100) - 20));
}

self.onmessage = async (event) => {
  const { id, width, height, data, quality } = event.data;
  try {
    if (!modulePromise) modulePromise = factory({ noInitialRun: true });
    const mod = await modulePromise;
    const out = mod.encode(new Uint8Array(data), width, height, { ...DEFAULTS, quality: avifQuality(quality) });
    if (!out) throw new Error('encode failed');
    const bytes = out.slice().buffer;
    self.postMessage({ id, ok: true, bytes }, [bytes]);
  } catch (err) {
    self.postMessage({ id, ok: false, error: 'AVIF encoding failed' });
  }
};
