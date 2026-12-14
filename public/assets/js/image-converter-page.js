// image-converter-page.js — Batch image converter (JPG, PNG, WebP, AVIF), 100% in the browser.
// Files are decoded with createImageBitmap (phone photos keep their orientation), drawn on a
// canvas and re-encoded; AVIF goes through the self-hosted WebAssembly encoder (avif-encode.js).
// Analytics carry fixed labels and counts only — never file names or image data.

import { formatBytes, canvasToBlob, loadBitmap, createZip, downloadBlob } from './image-utils.js';

const PAGE_NAME = 'Image Converter';
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const MAX_FILES = 200;

/** Same presets as the Lottie Optimizer (src/lib/lottie/images.ts). */
const PRESETS = { same: 0.9, excellent: 0.8, good: 0.65, smallest: 0.5 };
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };
const LABEL = { 'image/jpeg': 'JPG', 'image/png': 'PNG', 'image/webp': 'WebP', 'image/avif': 'AVIF', 'image/gif': 'GIF', 'image/bmp': 'BMP', 'image/heic': 'HEIC', 'image/heif': 'HEIF', 'image/svg+xml': 'SVG', 'image/tiff': 'TIFF', 'image/x-icon': 'ICO' };

const $ = (id) => document.getElementById(id);
const els = {
  dropZone: $('dropZone'),
  fileInput: $('fileInput'),
  browseBtn: $('browseBtn'),
  formatBtns: document.querySelectorAll('[data-format]'),
  presetBtns: document.querySelectorAll('[data-preset]'),
  qualitySection: $('qualitySection'),
  customWrap: $('customWrap'),
  qualitySlider: $('qualitySlider'),
  qualityValue: $('qualityValue'),
  bgColorSection: $('bgColorSection'),
  bgColor: $('bgColor'),
  formatNote: $('formatNote'),
  results: $('results'),
  fileList: $('fileList'),
  summary: $('summary'),
  zipBtn: $('zipBtn'),
  clearBtn: $('clearBtn'),
  addMoreBtn: $('addMoreBtn'),
  pageDrop: $('pageDrop'),
  preview: $('preview'),
  previewOriginal: $('previewOriginal'),
  previewConverted: $('previewConverted'),
  previewOriginalMeta: $('previewOriginalMeta'),
  previewConvertedMeta: $('previewConvertedMeta'),
};

const state = {
  format: 'image/webp',
  preset: 'excellent',
  custom: 0.75,
  /** @type {Array<{ id: number, file: File, url: string, width?: number, height?: number, status: string, out?: Blob, outUrl?: string, error?: string }>} */
  items: [],
  selected: null,
  job: 0,
};
let nextId = 1;
let avifModule = null;

function track(event, props) {
  if (typeof window.Analytics !== 'undefined') window.Analytics.track(event, { page: PAGE_NAME, ...props });
}

function quality() {
  return state.preset === 'custom' ? state.custom : PRESETS[state.preset];
}

function typeLabel(file) {
  if (LABEL[file.type]) return LABEL[file.type];
  const ext = (file.name.split('.').pop() || '').toUpperCase();
  return ext.length <= 5 ? ext : 'Image';
}

/** Browsers silently fall back to PNG for formats they cannot write. */
const canWrite = {};
async function browserCanWrite(mime) {
  if (mime in canWrite) return canWrite[mime];
  const c = document.createElement('canvas');
  c.width = c.height = 2;
  const blob = await canvasToBlob(c, mime, 0.8).catch(() => null);
  canWrite[mime] = !!blob && blob.type === mime;
  return canWrite[mime];
}

// ── Settings UI ──────────────────────────────────────────────────────────────
function renderSettings() {
  els.formatBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.format === state.format)));
  els.presetBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === state.preset)));
  const lossy = state.format !== 'image/png';
  els.qualitySection.classList.toggle('hidden', !lossy);
  els.customWrap.classList.toggle('hidden', state.preset !== 'custom');
  els.qualityValue.textContent = `${Math.round(state.custom * 100)}%`;
  els.bgColorSection.classList.toggle('hidden', state.format !== 'image/jpeg');
  const notes = {
    'image/jpeg': 'JPG works everywhere. It has no transparency: transparent areas get the background colour.',
    'image/png': 'PNG is lossless and keeps transparency. Photos get large: pick WebP or AVIF to save space.',
    'image/webp': 'WebP keeps transparency and is usually 25–35% smaller than JPG. Works in all current browsers.',
    'image/avif': 'AVIF is usually the smallest. It is slower to make (a 3.5 MB encoder loads once) and older apps may not open it.',
  };
  els.formatNote.textContent = notes[state.format];
}

// ── File list ────────────────────────────────────────────────────────────────
function changeText(before, after) {
  const pct = Math.round(((after - before) / before) * 100);
  if (pct < 0) return `<span class="text-emerald-600 dark:text-emerald-400 font-semibold">−${Math.abs(pct)}%</span>`;
  if (pct > 0) return `<span class="text-amber-600 dark:text-amber-400 font-semibold">+${pct}%</span>`;
  return '<span class="text-gray-500">0%</span>';
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function outName(item) {
  return `${item.file.name.replace(/\.[^.]+$/, '') || 'image'}.${EXT[state.format]}`;
}

function renderList() {
  const { items } = state;
  els.results.classList.toggle('hidden', items.length === 0);
  els.fileList.innerHTML = items
    .map((item) => {
      const dims = item.width ? `${item.width}×${item.height}` : '';
      let right = '';
      if (item.status === 'done' && item.out) {
        right = `<span class="font-mono">${formatBytes(item.out.size)}</span> ${changeText(item.file.size, item.out.size)}
          <button type="button" data-download="${item.id}" class="ml-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-700" aria-label="Download ${escapeHtml(outName(item))}">
            <svg class="bdt-i" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></svg>${EXT[state.format].toUpperCase()}
          </button>`;
      } else if (item.status === 'error') {
        right = `<span class="text-red-600 dark:text-red-400">${escapeHtml(item.error || 'Could not convert')}</span>`;
      } else if (item.status === 'working') {
        right = '<span class="text-blue-600 dark:text-blue-400">Converting…</span>';
      } else {
        right = '<span class="text-gray-400">Waiting</span>';
      }
      const selected = state.selected === item.id;
      return `<li class="flex items-center gap-3 p-2 rounded-lg border ${selected ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700'}">
        <button type="button" data-select="${item.id}" class="flex items-center gap-3 min-w-0 flex-1 text-left" aria-label="Preview ${escapeHtml(item.file.name)}">
          <img src="${item.url}" alt="" width="40" height="40" class="w-10 h-10 rounded object-cover bg-gray-100 dark:bg-gray-700 shrink-0" loading="lazy">
          <span class="min-w-0">
            <span class="block text-sm font-medium text-gray-900 dark:text-white truncate">${escapeHtml(item.file.name)}</span>
            <span class="block text-xs text-gray-500 dark:text-gray-400">${typeLabel(item.file)} · ${formatBytes(item.file.size)}${dims ? ' · ' + dims : ''}</span>
          </span>
        </button>
        <span class="flex items-center gap-1.5 text-xs shrink-0">${right}</span>
        <button type="button" data-remove="${item.id}" class="p-1 rounded text-gray-400 hover:text-red-600" aria-label="Remove ${escapeHtml(item.file.name)}">
          <svg class="bdt-i" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </li>`;
    })
    .join('');

  const done = items.filter((i) => i.status === 'done' && i.out);
  const before = done.reduce((n, i) => n + i.file.size, 0);
  const after = done.reduce((n, i) => n + i.out.size, 0);
  const working = items.some((i) => i.status === 'working' || i.status === 'waiting');
  els.summary.innerHTML = done.length
    ? `${done.length} of ${items.length} converted to ${LABEL[state.format]}: ${formatBytes(before)} → <strong>${formatBytes(after)}</strong> ${changeText(before, after)}${working ? ' · converting…' : ''}`
    : working
      ? `Converting ${items.length} ${items.length === 1 ? 'image' : 'images'}…`
      : '';
  els.zipBtn.disabled = done.length === 0;
  els.zipBtn.querySelector('span').textContent = done.length > 1 ? `Download all (${done.length}) as ZIP` : 'Download ZIP';
  renderPreview();
}

function renderPreview() {
  const item = state.items.find((i) => i.id === state.selected) || state.items[0];
  if (!item) {
    els.preview.classList.add('hidden');
    return;
  }
  els.preview.classList.remove('hidden');
  if (els.previewOriginal.getAttribute('src') !== item.url) els.previewOriginal.src = item.url;
  els.previewOriginalMeta.textContent = `${typeLabel(item.file)} · ${formatBytes(item.file.size)}${item.width ? ` · ${item.width}×${item.height}` : ''}`;
  if (item.outUrl) {
    if (els.previewConverted.getAttribute('src') !== item.outUrl) els.previewConverted.src = item.outUrl;
    els.previewConverted.classList.remove('invisible');
    els.previewConvertedMeta.textContent = `${LABEL[state.format]} · ${formatBytes(item.out.size)}`;
  } else {
    els.previewConverted.classList.add('invisible');
    els.previewConvertedMeta.textContent = item.status === 'error' ? 'Could not convert' : 'Converting…';
  }
}

// ── Conversion ───────────────────────────────────────────────────────────────
async function encode(bitmap, mime, q, background) {
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d');
  if (mime === 'image/jpeg') {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0);
  if (mime === 'image/avif' && !(await browserCanWrite('image/avif'))) {
    if (!avifModule) avifModule = await import('./avif-encode.js');
    const bytes = await avifModule.encodeAvif(ctx.getImageData(0, 0, canvas.width, canvas.height), q);
    return new Blob([bytes], { type: 'image/avif' });
  }
  const blob = await canvasToBlob(canvas, mime, mime === 'image/png' ? undefined : q);
  if (blob.type !== mime) throw new Error(`This browser cannot save ${LABEL[mime]}`);
  return blob;
}

/** Converts every item with the current settings; a newer run cancels an older one. */
async function convertAll() {
  const mine = ++state.job;
  const mime = state.format;
  const q = quality();
  const bg = els.bgColor.value;
  for (const item of state.items) {
    if (item.outUrl) URL.revokeObjectURL(item.outUrl);
    item.out = item.outUrl = item.error = undefined;
    item.status = 'waiting';
  }
  renderList();
  const started = performance.now();
  let ok = 0;
  let failed = 0;
  for (const item of state.items) {
    if (mine !== state.job) return;
    if (!state.items.includes(item)) continue;
    item.status = 'working';
    renderList();
    try {
      const bitmap = await loadBitmap(item.file);
      item.width = bitmap.width;
      item.height = bitmap.height;
      const out = await encode(bitmap, mime, q, bg);
      bitmap.close();
      if (mine !== state.job) return;
      item.out = out;
      item.outUrl = URL.createObjectURL(out);
      item.status = 'done';
      ok++;
    } catch (err) {
      if (mine !== state.job) return;
      item.status = 'error';
      item.error = /HEI[CF]/i.test(item.file.type) || /\.hei[cf]$/i.test(item.file.name)
        ? 'HEIC opens only in Safari: export it as JPG first'
        : err && /cannot save/.test(err.message) ? err.message : 'Could not read this image';
      failed++;
    }
    renderList();
  }
  if (ok + failed > 0) {
    track('image_converter_success', {
      output_type: mime,
      quality: mime === 'image/png' ? 'lossless' : state.preset,
      files: ok,
      failed,
      seconds: Math.round((performance.now() - started) / 1000),
    });
  }
}

let rerunTimer = null;
function rerun() {
  clearTimeout(rerunTimer);
  rerunTimer = setTimeout(() => {
    if (state.items.length) convertAll();
  }, 250);
}

function addFiles(fileList) {
  const files = Array.from(fileList).filter((f) => f.type.startsWith('image/') || /\.(png|jpe?g|webp|avif|gif|bmp|heic|heif|tiff?|ico|svg)$/i.test(f.name));
  if (files.length === 0) return;
  const room = MAX_FILES - state.items.length;
  let skipped = 0;
  for (const file of files.slice(0, Math.max(0, room))) {
    if (file.size > MAX_FILE_BYTES) {
      skipped++;
      continue;
    }
    state.items.push({ id: nextId++, file, url: URL.createObjectURL(file), status: 'waiting' });
  }
  if (state.selected === null && state.items.length) state.selected = state.items[0].id;
  track('image_converter_file_loaded', { files: files.length, skipped });
  convertAll();
}

function removeItem(id) {
  const i = state.items.findIndex((x) => x.id === id);
  if (i < 0) return;
  const [item] = state.items.splice(i, 1);
  URL.revokeObjectURL(item.url);
  if (item.outUrl) URL.revokeObjectURL(item.outUrl);
  if (state.selected === id) state.selected = state.items[0]?.id ?? null;
  renderList();
}

function clearAll() {
  state.job++;
  for (const item of state.items) {
    URL.revokeObjectURL(item.url);
    if (item.outUrl) URL.revokeObjectURL(item.outUrl);
  }
  state.items = [];
  state.selected = null;
  renderList();
}

function downloadOne(id) {
  const item = state.items.find((x) => x.id === id);
  if (!item?.out) return;
  downloadBlob(item.out, outName(item));
  track('image_converter_download', { output_format: EXT[state.format], files: 1 });
}

async function downloadZip() {
  const done = state.items.filter((i) => i.status === 'done' && i.out);
  if (done.length === 0) return;
  if (done.length === 1) return downloadOne(done[0].id);
  const used = new Set();
  const files = [];
  for (const item of done) {
    let name = outName(item);
    for (let n = 2; used.has(name); n++) name = outName(item).replace(/(\.\w+)$/, `-${n}$1`);
    used.add(name);
    files.push({ name, data: new Uint8Array(await item.out.arrayBuffer()) });
  }
  downloadBlob(new Blob([createZip(files)], { type: 'application/zip' }), `converted-${EXT[state.format]}-images.zip`);
  track('image_converter_download', { output_format: EXT[state.format], files: done.length, zip: 1 });
}

// ── Wiring ───────────────────────────────────────────────────────────────────
els.formatBtns.forEach((b) =>
  b.addEventListener('click', () => {
    state.format = b.dataset.format;
    renderSettings();
    rerun();
  })
);
els.presetBtns.forEach((b) =>
  b.addEventListener('click', () => {
    state.preset = b.dataset.preset;
    renderSettings();
    rerun();
  })
);
els.qualitySlider.addEventListener('input', () => {
  state.custom = Number(els.qualitySlider.value) / 100;
  renderSettings();
  rerun();
});
els.bgColor.addEventListener('input', rerun);

els.browseBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  els.fileInput.click();
});
els.addMoreBtn.addEventListener('click', () => els.fileInput.click());
els.dropZone.addEventListener('click', (e) => {
  if (e.target !== els.browseBtn) els.fileInput.click();
});
els.dropZone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    els.fileInput.click();
  }
});
els.fileInput.addEventListener('change', () => {
  if (els.fileInput.files?.length) addFiles(els.fileInput.files);
  els.fileInput.value = '';
});

// Drop anywhere on the page (otherwise the browser opens the image and the user leaves)
let dragDepth = 0;
const hasFiles = (e) => Array.from(e.dataTransfer?.types || []).includes('Files');
window.addEventListener('dragenter', (e) => {
  if (!hasFiles(e)) return;
  dragDepth++;
  els.pageDrop.classList.remove('hidden');
});
window.addEventListener('dragleave', (e) => {
  if (!hasFiles(e)) return;
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) els.pageDrop.classList.add('hidden');
});
window.addEventListener('dragover', (e) => {
  if (hasFiles(e)) e.preventDefault();
});
window.addEventListener('drop', (e) => {
  dragDepth = 0;
  els.pageDrop.classList.add('hidden');
  if (!hasFiles(e)) return;
  e.preventDefault();
  addFiles(e.dataTransfer.files);
});
// Paste images (screenshots)
window.addEventListener('paste', (e) => {
  const t = e.target;
  if (t && t.closest && t.closest('input, textarea, [contenteditable="true"]')) return;
  const files = Array.from(e.clipboardData?.files || []).filter((f) => f.type.startsWith('image/'));
  if (files.length) addFiles(files);
});

els.fileList.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.download) downloadOne(Number(btn.dataset.download));
  else if (btn.dataset.remove) removeItem(Number(btn.dataset.remove));
  else if (btn.dataset.select) {
    state.selected = Number(btn.dataset.select);
    renderList();
  }
});
els.zipBtn.addEventListener('click', downloadZip);
els.clearBtn.addEventListener('click', clearAll);

renderSettings();
renderList();
