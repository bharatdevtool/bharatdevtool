// avif-encode.js — AVIF encoding for the static pages, via the self-hosted worker in /avif/.
// Browsers can show AVIF but not save it; the worker runs libavif (WebAssembly) locally.
// The Next.js tools use the same worker through src/lib/image/avif.ts.

let worker = null;
let nextId = 1;
const waiting = new Map();

function getWorker() {
  if (worker) return worker;
  worker = new Worker('/avif/worker.js', { type: 'module' });
  worker.onmessage = (e) => {
    const job = waiting.get(e.data.id);
    if (!job) return;
    waiting.delete(e.data.id);
    if (e.data.ok) job.resolve(new Uint8Array(e.data.bytes));
    else job.reject(new Error('AVIF encoding failed'));
  };
  worker.onerror = () => {
    for (const job of waiting.values()) job.reject(new Error('The AVIF encoder could not load'));
    waiting.clear();
    worker.terminate();
    worker = null;
  };
  return worker;
}

/**
 * Encode RGBA pixels to AVIF.
 * @param {ImageData} pixels
 * @param {number} quality 0–1, on the same scale as WebP/JPG
 * @returns {Promise<Uint8Array>}
 */
export function encodeAvif(pixels, quality) {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    waiting.set(id, { resolve, reject });
    const data = pixels.data.slice().buffer;
    getWorker().postMessage({ id, width: pixels.width, height: pixels.height, data, quality }, [data]);
  });
}
