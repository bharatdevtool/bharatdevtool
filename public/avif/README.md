# AVIF encoder (self-hosted, so images never leave the browser and no CDN is used)

- avif_enc.js, avif_enc.wasm: `codec/enc/` of the npm package @jsquash/avif 2.1.1 (Apache-2.0, see
  LICENSE), the single-thread build (libavif + aom, BSD-2-Clause). It is not a project dependency.
- worker.js: ours. Module worker; message `{ id, width, height, data: RGBA ArrayBuffer, quality: 0–1 }`.

Used by the Image Converter (`/image-converter.html`, via `assets/js/avif-encode.js`) and the
Lottie Optimizer (`src/lib/image/avif.ts`). The wasm (~3.5 MB, ~1.1 MB gzipped) loads only when
someone picks AVIF. When upgrading, copy `codec/enc/avif_enc.js` and `avif_enc.wasm` again and
check the option names in the package's `meta.js`.
