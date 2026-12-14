// src/lib/image/avif.ts — Browser-only AVIF encoding via the self-hosted worker in public/avif/.
// The static pages use the same worker through public/assets/js/avif-encode.js.

let worker: Worker | null = null;
let nextId = 1;
const waiting = new Map<number, { resolve: (b: Uint8Array) => void; reject: (e: Error) => void }>();

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker('/avif/worker.js', { type: 'module' });
  worker.onmessage = (e: MessageEvent<{ id: number; ok: boolean; bytes?: ArrayBuffer }>) => {
    const job = waiting.get(e.data.id);
    if (!job) return;
    waiting.delete(e.data.id);
    if (e.data.ok && e.data.bytes) job.resolve(new Uint8Array(e.data.bytes));
    else job.reject(new Error('AVIF encoding failed'));
  };
  worker.onerror = () => {
    for (const job of waiting.values()) job.reject(new Error('The AVIF encoder could not load'));
    waiting.clear();
    worker?.terminate();
    worker = null;
  };
  return worker;
}

/** Encodes RGBA pixels to AVIF. `quality` is 0–1 on the same scale as WebP/JPG. */
export function encodeAvif(pixels: ImageData, quality: number): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    waiting.set(id, { resolve, reject });
    const data = pixels.data.slice().buffer;
    getWorker().postMessage({ id, width: pixels.width, height: pixels.height, data, quality }, [data]);
  });
}
