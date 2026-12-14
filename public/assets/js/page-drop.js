// Page-wide file drop for static tool pages (the Next.js pages use src/hooks/useFileDrop.ts).
//
// Without it, a file dropped anywhere outside a drop box makes the browser open the
// file and the user leaves the tool. Usage:
//
//   bdtPageDrop({ label: 'Drop an image', input: document.getElementById('upload') });
//   bdtPageDrop({ label: '…', accept: '.json', onFiles: (files, event) => { … } });
//
// With `input`, dropped files are handed to that <input type="file"> and its normal
// 'change' handler runs, so a drop behaves exactly like choosing the file.
// Files that don't match `accept` (default: the input's accept attribute) are skipped.
// A drop already handled by an inner drop box (it called preventDefault) is left alone.
(function () {
  'use strict';

  function matches(file, accept) {
    if (!accept) return true;
    const name = file.name.toLowerCase();
    const type = (file.type || '').toLowerCase();
    return accept.split(',').some((raw) => {
      const a = raw.trim().toLowerCase();
      if (!a) return false;
      if (a.startsWith('.')) return name.endsWith(a);
      if (a.endsWith('/*')) return type.startsWith(a.slice(0, -1));
      return type === a;
    });
  }

  /** Give files to an <input type="file"> as if the user had chosen them. */
  function feed(input, files) {
    const dt = new DataTransfer();
    (input.multiple ? files : files.slice(0, 1)).forEach((f) => dt.items.add(f));
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  let styled = false;
  function addStyles() {
    if (styled) return;
    styled = true;
    const css = document.createElement('style');
    css.textContent = `
.bdt-drop{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;
  background:rgba(248,250,252,.82);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);pointer-events:none}
.bdt-drop[hidden]{display:none}
.bdt-drop__box{margin:24px;display:flex;flex-direction:column;align-items:center;gap:10px;padding:32px 40px;
  border:2px dashed #2563EB;border-radius:16px;background:#fff;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.12);
  font-family:inherit}
.bdt-drop__box svg{width:40px;height:40px;color:#2563EB}
.bdt-drop__title{margin:0;font-size:14px;font-weight:600;color:#0F172A}
.bdt-drop__note{margin:0;font-size:12px;color:#64748B}
[data-theme="dark"] .bdt-drop{background:rgba(9,14,23,.82)}
[data-theme="dark"] .bdt-drop__box{background:#0F172A;border-color:#3B82F6}
[data-theme="dark"] .bdt-drop__box svg{color:#3B82F6}
[data-theme="dark"] .bdt-drop__title{color:#F8FAFC}
[data-theme="dark"] .bdt-drop__note{color:#94A3B8}`;
    document.head.appendChild(css);
  }

  const ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M12 13v8"/><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="m8 17 4-4 4 4"/></svg>';
  const NOTE = 'It stays in your browser. Nothing is uploaded.';

  function bdtPageDrop(opts) {
    const input = opts.input || null;
    const accept = opts.accept != null ? opts.accept : input ? input.accept : '';
    addStyles();

    const overlay = document.createElement('div');
    overlay.className = 'bdt-drop';
    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = `<div class="bdt-drop__box">${ICON}<p class="bdt-drop__title"></p><p class="bdt-drop__note"></p></div>`;
    const title = overlay.querySelector('.bdt-drop__title');
    const note = overlay.querySelector('.bdt-drop__note');
    document.body.appendChild(overlay);

    let hideTimer = 0;
    const show = (text, sub) => {
      clearTimeout(hideTimer);
      title.textContent = text;
      note.textContent = sub;
      overlay.hidden = false;
    };
    const hide = () => {
      overlay.hidden = true;
    };

    let depth = 0; // dragenter/dragleave fire for every child element crossed
    const hasFiles = (e) => Array.from((e.dataTransfer && e.dataTransfer.types) || []).includes('Files');

    window.addEventListener('dragenter', (e) => {
      if (!hasFiles(e)) return;
      depth++;
      show(opts.label, NOTE);
    });
    window.addEventListener('dragleave', (e) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) hide();
    });
    window.addEventListener('dragover', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault(); // allow the drop instead of opening the file
      e.dataTransfer.dropEffect = 'copy';
    });
    window.addEventListener('drop', (e) => {
      depth = 0;
      hide();
      if (!hasFiles(e) || e.defaultPrevented) return;
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files || []).filter((f) => matches(f, accept));
      if (!files.length) {
        show('This file type is not supported here', opts.acceptLabel || (accept ? `Use: ${accept}` : ''));
        hideTimer = setTimeout(hide, 2200);
        return;
      }
      if (opts.onFiles) opts.onFiles(files, e);
      else if (input) feed(input, files);
    });
  }

  bdtPageDrop.feed = feed;
  window.bdtPageDrop = bdtPageDrop;
})();
