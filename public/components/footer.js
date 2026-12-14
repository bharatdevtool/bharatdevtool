// Footer Component JavaScript - Simple and clean

/**
 * Returns base path for relative URLs (e.g. "" at root, "../" in jsondiff/ or jsondiff/index.html)
 * @returns {string}
 */
function getFooterBasePath() {
  const pathname = window.location.pathname || '/';
  const segments = pathname.split('/').filter(function(s) { return s.length > 0; });
  if (segments.length === 0) return '';
  const lastSegment = segments[segments.length - 1];
  const isFile = lastSegment.indexOf('.') > -1;
  const depth = isFile ? segments.length - 1 : segments.length;
  return depth > 0 ? '../'.repeat(depth) : '';
}

/** Link to the homepage (the tool directory), relative so it also works from sub-folders. */
function homeHref() {
  return getFooterBasePath() || './';
}

/** Alpha for All tools button backgrounds: 0 = fully transparent, 1 = fully opaque. Change this to see effect. */
const ALL_TOOLS_BUTTON_ALPHA = 0.07;

/**
 * Returns a random color with given alpha (0–1). Uses HSL for pleasant hues.
 * @param {number} alpha - 0 = transparent, 1 = opaque
 * @returns {string} hsla(...) CSS value
 */
function getRandomColorWithAlpha(alpha) {
  const h = Math.floor(Math.random() * 360);
  const s = 55;
  const l = 50;
  return 'hsla(' + h + ',' + s + '%,' + l + '%,' + alpha + ')';
}

/** Tool list: { label, href } - href is relative to root or full URL for external */
const ALL_TOOLS_LIST = [
  { label: 'JSON Formatter', href: 'jsonformatter/', cat: 'json' },
  { label: 'JSON Diff', href: 'jsondiff/', cat: 'json' },
  { label: 'DeepLink Launcher', href: 'deeplink.html', cat: 'qr-links' },
  { label: 'URL Encoder', href: 'url-encoder.html', cat: 'qr-links' },
  { label: 'Base64 Encoder', href: 'base64.html', cat: 'security' },
  { label: 'QR Code Generator', href: 'qr-generator-free.html', cat: 'qr-links' },
  { label: 'QR Code Decoder', href: 'qr-decoder.html', cat: 'qr-links' },
  { label: 'Regex Tester', href: 'regex-tester.html', cat: 'developer' },
  { label: 'Regex Generator', href: 'regex-generator.html', cat: 'developer' },
  { label: 'Regex Library', href: 'regex-library.html', cat: 'developer' },
  { label: 'Color Picker', href: 'color-picker.html', cat: 'design' },
  { label: 'Gradient Generator', href: 'gradient-generator.html', cat: 'design' },
  { label: 'cURL Tester', href: 'curl-tester.html', cat: 'developer' },
  { label: 'cURL Comparison', href: 'curl-comparison.html', cat: 'developer' },
  { label: 'WhatsApp Link Generator', href: 'whatsapp-link.html', cat: 'qr-links' },
  { label: 'QuickDrop', href: 'quickdrop', cat: 'qr-links' },
  { label: 'UUID Generator', href: 'uuid-generator.html', cat: 'security' },
  { label: 'Percentage Calculator', href: 'percentage-calculator.html', cat: 'calculators' },
  { label: 'BMI Calculator', href: 'bmi-calculator.html', cat: 'calculators' },
  { label: 'GST Calculator', href: 'gst-calculator.html', cat: 'calculators' },
  { label: 'EMI Calculator', href: 'emi-calculator.html', cat: 'calculators' },
  { label: 'Unix Timestamp Converter', href: 'timestamp-converter.html', cat: 'calculators' },
  { label: 'JWT Decoder', href: 'jwt-decoder.html', cat: 'security' },
  { label: 'PNG to JPG, WebP & AVIF Converter', href: 'image-converter.html', cat: 'image' },
  { label: 'Image Resizer', href: 'image-resizer.html', cat: 'image' },
  { label: 'Image Compressor', href: 'image-compressor.html', cat: 'image' },
  { label: 'Image to Text (OCR)', href: 'image-to-text', cat: 'image' },
  { label: 'Passport Size Photo Maker', href: 'passport-size-photo-maker', cat: 'image' },
  { label: 'Resize Image to KB', href: 'resize-image-to-kb.html', cat: 'image' },
  { label: 'Hash Generator', href: 'hash-generator.html', cat: 'security' },
  { label: 'CSV ↔ JSON Converter', href: 'csv-json-converter.html', cat: 'json' },
  { label: 'YAML ↔ JSON Converter', href: 'yaml-json-converter.html', cat: 'json' },
  { label: 'Diff Checker', href: 'diff-checker.html', cat: 'developer' },
  { label: 'Cron Expression Generator', href: 'cron-generator.html', cat: 'developer' },
  { label: 'Lorem Ipsum Generator', href: 'lorem-ipsum.html', cat: 'developer' },
  { label: 'Timezone Converter', href: 'timezone-converter.html', cat: 'calculators' },
  { label: 'Markdown to HTML', href: 'markdown-to-html.html', cat: 'developer' },
  { label: 'JSON to TypeScript Interface', href: 'json-to-typescript.html', cat: 'json' },
  { label: 'HTML Formatter & Beautifier', href: 'html-formatter.html', cat: 'developer' },
  { label: 'Favicon Generator', href: 'favicon-generator.html', cat: 'image' },
  { label: 'Compress PDF', href: 'compress-pdf', cat: 'pdf' },
  { label: 'Merge PDF', href: 'merge-pdf', cat: 'pdf' },
  { label: 'Split PDF', href: 'split-pdf', cat: 'pdf' },
  { label: 'Organize PDF', href: 'organize-pdf', cat: 'pdf' },
  { label: 'PDF to JPG', href: 'pdf-to-jpg', cat: 'pdf' },
  { label: 'JPG to PDF', href: 'jpg-to-pdf', cat: 'pdf' },
  { label: 'Protect PDF', href: 'protect-pdf', cat: 'pdf' },
  { label: 'Unlock PDF', href: 'unlock-pdf', cat: 'pdf' },
  { label: 'Edit PDF', href: 'pdf-editor', cat: 'pdf' },
  { label: 'Sign PDF', href: 'sign-pdf', cat: 'pdf' },
  { label: 'Redact PDF', href: 'redact-pdf', cat: 'pdf' },
  { label: 'Watermark PDF', href: 'watermark-pdf', cat: 'pdf' },
  { label: 'Add Page Numbers to PDF', href: 'add-page-numbers', cat: 'pdf' },
  { label: 'Grayscale PDF', href: 'grayscale-pdf', cat: 'pdf' },
  { label: 'Edit PDF Metadata', href: 'pdf-metadata', cat: 'pdf' },
  { label: 'Share PDF with Expiry', href: 'share-pdf-with-expiry', cat: 'pdf' },
  { label: 'Image to PDF', href: 'image-to-pdf', cat: 'pdf' },
  { label: 'PDF to Image', href: 'pdf-to-image', cat: 'pdf' },
  { label: 'Aadhaar & ID Card Print', href: 'aadhaar-card-print', cat: 'pdf' },
  { label: 'Document Scanner', href: 'document-scanner', cat: 'pdf' },
  { label: 'Make PDF Look Scanned', href: 'make-pdf-look-scanned', cat: 'pdf' },
  { label: 'Lottie Player & Editor', href: 'lottie-player', cat: 'design' },
  { label: 'Lottie Converter', href: 'lottie-converter', cat: 'design' },
  { label: 'Lottie Validator', href: 'lottie-validator', cat: 'design' },
  { label: 'Lottie Optimizer & Compressor', href: 'lottie-optimizer', cat: 'design' },
  { label: 'Lottie Fixer', href: 'lottie-fixer', cat: 'design' },
  { label: 'Add Audio to Lottie', href: 'add-audio-to-lottie', cat: 'design' },
  { label: 'Suggest Tool', href: 'https://forms.gle/TA7WEhzzQ6csQFGZ7', external: true }
];

/**
 * Tool categories, in display order. Each ALL_TOOLS_LIST entry's `cat` is one
 * of these ids. Must match CATEGORY_SLUGS in src/config/tools.ts (tested).
 * `hub` is the category's landing page (src/config/hubs.ts, CATEGORY_HUB; tested).
 */
const TOOL_CATEGORIES = [
  { id: 'json', label: 'JSON & Data', hub: 'json-tools', icon: '<svg class="bdt-i" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.125em;flex-shrink:0"><path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/></svg>' },
  { id: 'image', label: 'Image', hub: 'image-tools', icon: '<svg class="bdt-i" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.125em;flex-shrink:0"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>' },
  { id: 'pdf', label: 'PDF', hub: 'pdf-tools', icon: '<svg class="bdt-i" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.125em;flex-shrink:0"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>' },
  { id: 'qr-links', label: 'QR & Links', hub: 'qr-code-tools', icon: '<svg class="bdt-i" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.125em;flex-shrink:0"><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/></svg>' },
  { id: 'developer', label: 'Developer', hub: 'developer-tools', icon: '<svg class="bdt-i" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.125em;flex-shrink:0"><path d="M12 19h8"/><path d="m4 17 6-6-6-6"/></svg>' },
  { id: 'security', label: 'Encode & Security', hub: 'encoding-tools', icon: '<svg class="bdt-i" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.125em;flex-shrink:0"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>' },
  { id: 'calculators', label: 'Calculators & Time', hub: 'calculators', icon: '<svg class="bdt-i" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.125em;flex-shrink:0"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg>' },
  { id: 'design', label: 'Design & Animation', hub: 'design-tools', icon: '<svg class="bdt-i" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.125em;flex-shrink:0"><path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/></svg>' }
];

/** Footer: one tile per category (instead of every tool) linking to its category page. */
function createAllToolsSection() {
  const base = getFooterBasePath();
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = base + 'components/all-tools.css';
  document.head.appendChild(link);

  const tiles = TOOL_CATEGORIES.map(function(cat) {
    const count = ALL_TOOLS_LIST.filter(function(t) { return t.cat === cat.id; }).length;
    const bgColor = getRandomColorWithAlpha(ALL_TOOLS_BUTTON_ALPHA);
    return '<a href="' + base + cat.hub + '" class="all-tools-btn category-tile" style="background-color:' + bgColor + '">' +
      '<span class="category-tile-icon" aria-hidden="true">' + cat.icon + '</span>' +
      '<span class="category-tile-label">' + cat.label + '</span>' +
      '<span class="category-tile-count">' + count + ' tools</span></a>';
  }).join('');

  const html = '<section class="all-tools-section" aria-label="Tool categories">' +
    '<div class="all-tools-container">' +
    '<h2 class="all-tools-title">Browse free tools by category</h2>' +
    '<div class="all-tools-grid category-grid">' + tiles + '</div>' +
    '<p class="all-tools-more"><a href="' + homeHref() + '">See all ' + ALL_TOOLS_LIST.filter(function(t) { return t.cat; }).length + ' tools</a>' +
    ' · <a href="https://forms.gle/TA7WEhzzQ6csQFGZ7" target="_blank" rel="noopener noreferrer">Suggest a tool</a></p>' +
    '</div></section>';
  document.body.insertAdjacentHTML('beforeend', html);
}

/** Normalise a path so "/base64", "/base64.html" and "base64.html" compare equal. */
function normaliseToolPath(path) {
  let p = String(path || '').split(/[?#]/)[0].replace(/^\/+/, '').replace(/\.html$/, '').replace(/\/index$/, '/');
  if (p === '' || p === 'index') return 'index';
  return p.replace(/\/$/, '') || 'index';
}

/**
 * Related-tools bar under the trust strip: the other tools in the current
 * tool's category, so the next step (e.g. resize → compress) is one tap away.
 */
function createRelatedToolsBar() {
  if (document.querySelector('.related-tools')) return;
  const here = normaliseToolPath(window.location.pathname);
  const current = ALL_TOOLS_LIST.find(function(t) { return t.cat && normaliseToolPath(t.href) === here; });
  if (!current) return;
  const cat = TOOL_CATEGORIES.find(function(c) { return c.id === current.cat; });
  const base = getFooterBasePath();
  const links = ALL_TOOLS_LIST.filter(function(t) { return t.cat === current.cat; }).map(function(t) {
    const isCurrent = t === current;
    return '<a href="' + base + t.href + '" class="related-link' + (isCurrent ? ' is-current' : '') + '"' +
      (isCurrent ? ' aria-current="page"' : '') + '>' + t.label + '</a>';
  }).join('');
  const bar = '<nav class="related-tools" aria-label="' + cat.label + ' tools">' +
    '<span class="related-title">' + cat.label + ':</span>' + links +
    '<a href="' + base + cat.hub + '" class="related-link related-all">All ' + cat.label + ' tools →</a></nav>';
  const anchor = document.querySelector('.trust-strip');
  if (anchor) anchor.insertAdjacentHTML('afterend', bar);
}

function createFooter(version = '1.0') {
  const currentYear = new Date().getFullYear();
  const base = getFooterBasePath();
  const footerHTML = `
    <footer class="site-footer">
      <section class="footer-hero">
        <h2>Thank you!</h2>
        <p>Thanks for being part of the Bharat Dev Tools community. If you have ideas, we'd love to hear them.</p>
      </section>
      <section class="footer-meta">
        <p class="made-in">Built with <svg class="bdt-i" width="1em" height="1em" viewBox="0 0 24 24" fill="#ef4444" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="love" role="img" style="display:inline-block;vertical-align:-0.125em"><path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/></svg> in India</p>
        <nav class="footer-links" aria-label="Footer links" style="flex-wrap:wrap;justify-content:center;max-width:100%">
          <a href="${base}about.html">About</a>
          <span class="sep">•</span>
          <a href="${base}privacy.html">Privacy</a>
          <span class="sep">•</span>
          <a href="https://forms.gle/TA7WEhzzQ6csQFGZ7" target="_blank" rel="noopener noreferrer">Contact us</a>
          <span class="sep">•</span>
          <a href="https://forms.gle/TA7WEhzzQ6csQFGZ7" target="_blank" rel="noopener noreferrer">Suggestions</a>
        </nav>
      </section>
      <section class="footer-copy">
        <small>Copyright © BharatDevTool ${currentYear} | v${version}</small>
      </section>
    </footer>
  `;

  // Insert footer before closing body tag
  document.body.insertAdjacentHTML('beforeend', footerHTML);
}

/**
 * One-line trust strip shown right below the header on every static page:
 * the tools are free and nothing the user enters or uploads leaves the browser.
 */
function createTrustBadge() {
  if (document.querySelector('.trust-strip')) return;
  const strip = '<p class="trust-strip"><strong>100% free</strong> · No sign-up · ' +
    '<span class="trust-long">Your data never leaves your browser</span>' +
    '<span class="trust-short">Nothing uploaded</span></p>';
  const header = document.querySelector('body > header, header.secondary-header');
  if (header) header.insertAdjacentHTML('afterend', strip);
  else {
    const main = document.querySelector('main');
    if (!main) return;
    main.insertAdjacentHTML('afterbegin', strip);
  }
  if (!document.getElementById('trust-strip-style')) {
    // Styles live here because not every page loads footer.css.
    const style = document.createElement('style');
    style.id = 'trust-strip-style';
    style.textContent = TRUST_STRIP_CSS;
    document.head.appendChild(style);
  }
}

const TRUST_STRIP_CSS = `
.trust-strip {
  margin: 0; padding: 6px 16px; text-align: center;
  font-size: 13px; line-height: 1.4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  color: #047857;
}
[data-theme="dark"] .trust-strip, .dark .trust-strip { color: #6ee7b7; }
.trust-strip .trust-short { display: none; }
.related-tools {
  display: flex; align-items: center; gap: 6px; overflow-x: auto; white-space: nowrap;
  padding: 6px 16px 8px; justify-content: safe center; scrollbar-width: none;
  font-size: 13px;
}
.related-tools::-webkit-scrollbar { display: none; }
.continue-card {
  display: flex; align-items: center; gap: 14px; max-width: 640px; margin: 0 auto 20px;
  padding: 12px 14px; border-radius: 12px; text-align: left;
  background: #eff6ff; border: 1px solid #bfdbfe; color: #0f172a;
}
.continue-card .cc-icon {
  flex-shrink: 0; width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center;
  background: #2563eb; color: #fff;
}
.continue-card .cc-text { flex: 1; min-width: 0; line-height: 1.35; }
.continue-card .cc-kicker { display: block; font-size: 12px; color: #475569; }
.continue-card .cc-name { display: block; font-size: 15px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.continue-card .cc-open {
  flex-shrink: 0; padding: 8px 14px; border-radius: 8px; background: #2563eb; color: #fff;
  font-size: 14px; font-weight: 600; text-decoration: none; white-space: nowrap;
}
.continue-card .cc-open:hover { background: #1d4ed8; }
.continue-card .cc-close, .return-note .rn-close {
  flex-shrink: 0; border: 0; background: transparent; color: inherit; opacity: 0.6; cursor: pointer;
  padding: 4px; border-radius: 6px; line-height: 0;
}
.continue-card .cc-close:hover, .return-note .rn-close:hover { opacity: 1; background: rgba(127, 127, 127, 0.15); }
[data-theme="dark"] .continue-card, .dark .continue-card { background: #0f172a; border-color: #1e3a8a; color: #e2e8f0; }
[data-theme="dark"] .continue-card .cc-kicker, .dark .continue-card .cc-kicker { color: #94a3b8; }
[data-theme="dark"] .continue-card .cc-icon, .dark .continue-card .cc-icon,
[data-theme="dark"] .continue-card .cc-open, .dark .continue-card .cc-open { background: #3b82f6; }
[data-theme="dark"] .continue-card .cc-open:hover, .dark .continue-card .cc-open:hover { background: #2563eb; }
@media (max-width: 520px) {
  .continue-card { gap: 10px; padding: 10px; }
  .continue-card .cc-icon { display: none; }
  .continue-card .cc-open { padding: 8px 10px; }
}
.return-note {
  display: flex; align-items: center; justify-content: center; gap: 8px;
  margin: 0; padding: 0 16px 6px; font-size: 13px; color: #475569;
}
.return-note a { color: #2563eb; font-weight: 600; text-decoration: none; }
.return-note a:hover { text-decoration: underline; }
[data-theme="dark"] .return-note, .dark .return-note { color: #94a3b8; }
[data-theme="dark"] .return-note a, .dark .return-note a { color: #93c5fd; }
.related-tools .related-title { font-weight: 600; opacity: 0.75; margin-right: 2px; flex-shrink: 0; }
.related-tools .related-link {
  flex-shrink: 0; padding: 4px 10px; border-radius: 9999px; text-decoration: none;
  color: inherit; border: 1px solid rgba(127, 127, 127, 0.28);
}
.related-tools .related-link:hover { border-color: #3b82f6; color: #2563eb; }
.related-tools .related-link.is-current { background: #2563eb; border-color: #2563eb; color: #fff; }
.related-tools .related-all { border-style: dashed; }
[data-theme="dark"] .related-tools, .dark .related-tools { color: #e5e7eb; }
[data-theme="dark"] .related-tools .related-link:hover, .dark .related-tools .related-link:hover { color: #93c5fd; border-color: #60a5fa; }
@media (max-width: 520px) {
  .related-tools { justify-content: flex-start; font-size: 12px; }
  .trust-strip { font-size: 12px; }
  .trust-strip .trust-long { display: none; }
  .trust-strip .trust-short { display: inline; }
}
`;

const CLOSE_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
const HISTORY_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>';
const COMPARISON_CHECK_SVG = '<span class="bdt-icon-check" aria-hidden="true"><svg class="bdt-i" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>';
const COMPARISON_CROSS_SVG = '<span class="bdt-icon-cross" aria-hidden="true"><svg class="bdt-i" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></span>';
const COMPARISON_SHIELD_SVG = '<svg class="bdt-i" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.125em;flex-shrink:0"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>';

const COMPARISON_TABLE_CSS = `
.bdt-comparison-section {
  width: 100%;
  max-width: 900px;
  margin: 48px auto 24px;
  padding: 0 16px;
  box-sizing: border-box;
}
.bdt-comp-header {
  margin-bottom: 20px;
}
.bdt-comp-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 600;
  background: rgba(37, 99, 235, 0.08);
  color: #2563eb;
  margin-bottom: 8px;
}
[data-theme="dark"] .bdt-comp-badge, .dark .bdt-comp-badge {
  background: rgba(59, 130, 246, 0.15);
  color: #93c5fd;
}
.bdt-comp-title {
  font-size: 20px;
  font-weight: 700;
  margin: 0 0 6px;
  color: var(--fg, #0f172a);
  letter-spacing: -0.01em;
}
.bdt-comp-subtitle {
  font-size: 13px;
  color: #64748b;
  margin: 0;
  line-height: 1.5;
}
[data-theme="dark"] .bdt-comp-subtitle, .dark .bdt-comp-subtitle {
  color: #94a3b8;
}
.bdt-comp-table-wrapper {
  overflow-x: auto;
  border-radius: 14px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
[data-theme="dark"] .bdt-comp-table-wrapper, .dark .bdt-comp-table-wrapper {
  background: #0b1220;
  border-color: rgba(255, 255, 255, 0.1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}
.bdt-comp-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 13px;
  line-height: 1.45;
}
.bdt-comp-table th {
  padding: 12px 16px;
  font-weight: 600;
  color: var(--fg, #0f172a);
  background: rgba(0, 0, 0, 0.02);
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}
[data-theme="dark"] .bdt-comp-table th, .dark .bdt-comp-table th {
  background: rgba(255, 255, 255, 0.02);
  border-bottom-color: rgba(255, 255, 255, 0.08);
}
.bdt-comp-table td {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  vertical-align: top;
  color: var(--fg, #0f172a);
}
[data-theme="dark"] .bdt-comp-table td, .dark .bdt-comp-table td {
  border-bottom-color: rgba(255, 255, 255, 0.06);
}
.bdt-comp-table tr:last-child td {
  border-bottom: none;
}
.bdt-comp-table tr:hover td {
  background: rgba(0, 0, 0, 0.015);
}
[data-theme="dark"] .bdt-comp-table tr:hover td {
  background: rgba(255, 255, 255, 0.02);
}
.bdt-col-highlight {
  background: rgba(37, 99, 235, 0.03) !important;
  color: #2563eb !important;
  font-weight: 700;
  border-left: 1px solid rgba(37, 99, 235, 0.1);
  border-right: 1px solid rgba(37, 99, 235, 0.1);
}
[data-theme="dark"] .bdt-col-highlight, .dark .bdt-col-highlight {
  background: rgba(59, 130, 246, 0.06) !important;
  color: #60a5fa !important;
  border-left-color: rgba(59, 130, 246, 0.18);
  border-right-color: rgba(59, 130, 246, 0.18);
}
.bdt-comp-cell {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}
.bdt-icon-check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
  flex-shrink: 0;
  margin-top: 1px;
}
[data-theme="dark"] .bdt-icon-check, .dark .bdt-icon-check {
  background: rgba(16, 185, 129, 0.2);
  color: #34d399;
}
.bdt-icon-cross {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
  flex-shrink: 0;
  margin-top: 1px;
}
[data-theme="dark"] .bdt-icon-cross, .dark .bdt-icon-cross {
  background: rgba(239, 68, 68, 0.2);
  color: #f87171;
}
.bdt-live-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  margin-right: 6px;
  vertical-align: middle;
}
.bdt-comp-competitor-val {
  color: #64748b;
}
[data-theme="dark"] .bdt-comp-competitor-val, .dark .bdt-comp-competitor-val {
  color: #94a3b8;
}
@media (max-width: 640px) {
  .bdt-comp-title { font-size: 18px; }
  .bdt-comp-table th, .bdt-comp-table td { padding: 10px 12px; font-size: 12px; }
}
`;

const COMPARISONS_BY_CAT = {
  'json': {
    title: 'Bharat Dev Tools vs Standard Online JSON Formatters',
    subtitle: 'Confidential API keys, tokens, and database exports are parsed entirely client-side without network requests.',
    features: [
      {
        name: 'Confidential Data Security',
        bharatDevTools: '100% Client-Side (Tokens never sent over network)',
        competitors: 'Sent to remote backend parser APIs'
      },
      {
        name: '64-Bit Integer Precision',
        bharatDevTools: 'Exact BigInt Preservation (Never rounded)',
        competitors: 'IEEE-754 Numeric Precision Loss (Alters IDs)'
      },
      {
        name: 'Syntax Auto-Repair',
        bharatDevTools: 'Fixes Trailing Commas, Unquoted Keys & Single Quotes',
        competitors: 'Throws syntax error with no auto-fix option'
      },
      {
        name: 'Interactive Grid Editor',
        bharatDevTools: 'Spreadsheet Grid View with Filter, Sort & CSV Export',
        competitors: 'Raw code view only (no tabular editing)'
      },
      {
        name: 'Direct Disk Save (Ctrl+S)',
        bharatDevTools: 'Native File System API (Overwrites original file)',
        competitors: 'Only downloads duplicate file copies'
      },
      {
        name: 'JSONPath Queries',
        bharatDevTools: 'Client-Side Real-Time JSONPath Query Engine',
        competitors: 'Not supported or requires command-line tools'
      }
    ]
  },
  'image': {
    title: 'Bharat Dev Tools vs Typical Image Compression Services',
    subtitle: 'Fast, secure image processing directly via HTML5 Canvas and Web Workers without third-party cloud uploads.',
    features: [
      {
        name: 'Processing Pipeline',
        bharatDevTools: '100% In-Browser Canvas API & Web Workers',
        competitors: 'Uploaded to third-party compression servers'
      },
      {
        name: 'Batch Processing',
        bharatDevTools: 'Unlimited Photos (Parallel local compression)',
        competitors: 'Limited to 5 to 20 images on free tier'
      },
      {
        name: 'Quality Adjustment',
        bharatDevTools: 'Granular 1% to 100% Slider with Live Byte Preview',
        competitors: 'Fixed, non-customizable compression presets'
      },
      {
        name: 'Format Support',
        bharatDevTools: 'JPG, PNG, WebP & AVIF, in bulk with ZIP download',
        competitors: 'Often locks WebP or charges for exports'
      },
      {
        name: 'Watermarks / Branding',
        bharatDevTools: '100% Clean Output (Zero watermarks)',
        competitors: 'Applies watermark or forces paid plan'
      }
    ]
  },
  'qr-links': {
    title: 'Bharat Dev Tools vs Commercial QR Code Generators',
    subtitle: 'Generate permanent static QR codes with zero expiration dates, zero tracking redirects, and no forced logos.',
    features: [
      {
        name: 'QR Code Lifespan',
        bharatDevTools: 'Static QR Codes That Never Expire',
        competitors: 'Deactivated after 14 days to force a subscription'
      },
      {
        name: 'Watermarks & Branding',
        bharatDevTools: 'Zero Forced Watermarks (Custom logo support)',
        competitors: 'Forces company logo in center unless upgraded'
      },
      {
        name: 'Scan Redirect Tracking',
        bharatDevTools: 'Direct Data (Scanners reach destination directly)',
        competitors: 'Redirects through intermediary tracking servers'
      },
      {
        name: 'Print Export Resolution',
        bharatDevTools: 'Print-Ready Vector SVG & 4096px High-Res PNG',
        competitors: 'Low-resolution only (SVG locked behind paywall)'
      },
      {
        name: 'Supported Formats Free',
        bharatDevTools: '11 Types Free (UPI, Wi-Fi, vCard, WhatsApp, etc.)',
        competitors: 'Business types locked behind premium tiers'
      }
    ]
  },
  'developer': {
    title: 'Bharat Dev Tools vs Typical Developer Utilities',
    subtitle: 'Purpose-built developer utilities designed for instant execution, zero latency, and zero telemetry.',
    features: [
      {
        name: 'Security & Telemetry',
        bharatDevTools: 'Zero Analytics on Inputs (Tokens & keys stay local)',
        competitors: 'Inputs often sent to telemetry or analytics servers'
      },
      {
        name: 'Offline Capable',
        bharatDevTools: 'Runs 100% Offline in Browser Cache',
        competitors: 'Fails to function without active internet'
      },
      {
        name: 'Computation Latency',
        bharatDevTools: 'Instant Computation (0ms network roundtrip)',
        competitors: 'Subject to remote server latency and queues'
      },
      {
        name: 'Account & Sign-In',
        bharatDevTools: 'Immediate Access (No sign-in or API keys needed)',
        competitors: 'Requires registration or developer account'
      }
    ]
  },
  'security': {
    title: 'Bharat Dev Tools vs Remote Cryptographic Tools',
    subtitle: 'Cryptographic hashing, decoding, and key generation powered strictly by the native W3C Web Crypto API.',
    features: [
      {
        name: 'Secret Key Protection',
        bharatDevTools: 'Web Crypto API (Keys never leave browser memory)',
        competitors: 'Secrets transmitted across network to server'
      },
      {
        name: 'Network Access',
        bharatDevTools: 'Zero Network Requests for Hash/Decode',
        competitors: 'Logged in web server proxy and access logs'
      },
      {
        name: 'Offline Verification',
        bharatDevTools: 'Runs Fully Offline without an Internet Connection',
        competitors: 'Requires continuous internet connection'
      },
      {
        name: 'Output Integrity',
        bharatDevTools: 'RFC-Compliant Standard Implementations',
        competitors: 'Often injects promotional wrapper text'
      }
    ]
  },
  'calculators': {
    title: 'Bharat Dev Tools vs Commercial Calculator Portals',
    subtitle: 'Fast, responsive financial and time calculators with instant live feedback on every keystroke.',
    features: [
      {
        name: 'Calculation Speed',
        bharatDevTools: 'Real-Time Dynamic Recalculation on Every Keystroke',
        competitors: 'Requires page reloads or submit button clicks'
      },
      {
        name: 'Amortization & Schedules',
        bharatDevTools: 'Complete Month-by-Month Table & CSV Export Free',
        competitors: 'Summary only (full schedule requires lead capture)'
      },
      {
        name: 'Distraction-Free UI',
        bharatDevTools: 'Zero Popups, Zero Ads, Clean Clean Layout',
        competitors: 'Heavy display advertisements and financial offers'
      },
      {
        name: 'Offline Support',
        bharatDevTools: 'Functions Locally without Network Connection',
        competitors: 'Reloads on every adjustment'
      }
    ]
  },
  'design': {
    title: 'Bharat Dev Tools vs Cloud Animation Services',
    subtitle: 'Inspect, validate, optimize and play Lottie animations locally with zero intellectual property leakage.',
    features: [
      {
        name: 'Asset Confidentiality',
        bharatDevTools: '100% In-Browser Rendering (Unreleased assets stay safe)',
        competitors: 'Uploaded to third-party cloud hosting servers'
      },
      {
        name: 'Engine Performance',
        bharatDevTools: 'Hardware-Accelerated WebAssembly Canvas/SVG',
        competitors: 'Server-side video transcoding queues'
      },
      {
        name: 'File Size Limits',
        bharatDevTools: 'No Artificial File Size Caps',
        competitors: 'Restricts animation JSON size on free plans'
      },
      {
        name: 'No Sign-Up or Paywall',
        bharatDevTools: 'Instant 1-Click Inspection and Playback',
        competitors: 'Requires paid subscription for basic dev features'
      }
    ]
  }
};

function escapeHtmlText(s) {
  return String(s).replace(/[&<>"']/g, function(c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/** Label for a page that is not in ALL_TOOLS_LIST (generated pages like resize-image-to-20kb.html). */
function labelFromPath(path) {
  const slug = String(path).replace(/^\/+|\/+$/g, '').replace(/\.html$/, '').split('/').pop() || '';
  const UPPER = /^(qr|kb|pdf|jpg|png|upsc|ssc|neet|jee|ibps|sbi|rrb|ctet|cuet|json|url|gst|emi|bmi|cm|mm)$/i;
  const words = slug.split('-').filter(Boolean).map(function(w, i) {
    if (UPPER.test(w)) return w.toUpperCase();
    if (/^\d+kb$/i.test(w)) return w.slice(0, -2) + ' KB';
    return i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w;
  });
  return words.join(' ');
}

function readLastToolCookie() {
  try {
    const match = document.cookie.split('; ').find(function(c) { return c.indexOf('bdt_last_tool=') === 0; });
    return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : '';
  } catch (e) { return ''; }
}

/**
 * Homepage only: a "Welcome back" card linking to the tool used last. Typed and
 * bookmarked visits are sent there automatically by the script in index.html's
 * <head>; everyone else (Google, links, the logo) sees the directory with this card.
 */
function createContinueCard() {
  if (normaliseToolPath(window.location.pathname) !== 'index') return;
  try {
    // "?all" (from "See all tools") only exists to skip the redirect: tidy the address bar.
    if (window.location.search === '?all') history.replaceState(history.state, '', window.location.pathname + window.location.hash);
    if (sessionStorage.getItem('bdt_continue_hidden')) return;
  } catch (e) {}
  const last = readLastToolCookie();
  if (!last || !/^\/[a-z0-9][a-z0-9._\-\/]*$/i.test(last) || /\/\/|\.\./.test(last)) return;
  // Same exclusions as the redirect in index.html's <head> (older cookies may still hold these).
  if (/^\/(index\.html|test\/|open\b|og\/)/.test(last)) return;
  if (normaliseToolPath(last) === 'index') return;
  const tool = ALL_TOOLS_LIST.find(function(t) { return t.cat && normaliseToolPath(t.href) === normaliseToolPath(last); });
  const label = tool ? tool.label : labelFromPath(last);
  if (!label) return;
  const href = tool ? getFooterBasePath() + tool.href : last;
  const html = '<div class="continue-card" role="region" aria-label="Continue where you left off">' +
    '<span class="cc-icon">' + HISTORY_SVG + '</span>' +
    '<span class="cc-text"><span class="cc-kicker">Welcome back. Continue where you left off</span>' +
    '<span class="cc-name">' + escapeHtmlText(label) + '</span></span>' +
    '<a class="cc-open" href="' + escapeHtmlText(href) + '">Open →</a>' +
    '<button type="button" class="cc-close" aria-label="Hide">' + CLOSE_SVG + '</button></div>';
  const anchor = document.querySelector('.tool-filter-bar') || document.querySelector('.features-container');
  if (!anchor) return;
  if (anchor.classList.contains('tool-filter-bar')) anchor.insertAdjacentHTML('beforebegin', html);
  else anchor.insertAdjacentHTML('afterbegin', html);
  const card = document.querySelector('.continue-card');
  card.querySelector('.cc-close').addEventListener('click', function() {
    card.remove();
    try { sessionStorage.setItem('bdt_continue_hidden', '1'); } catch (e) {}
  });
}

/**
 * Tool pages: right after the homepage sent this tab here automatically,
 * show a one-time line with a way back to the full directory.
 */
function createReturnNote() {
  if (normaliseToolPath(window.location.pathname) === 'index') return;
  try {
    if (sessionStorage.getItem('bdt_auto_note') !== '1') return;
    sessionStorage.removeItem('bdt_auto_note');
  } catch (e) { return; }
  const html = '<p class="return-note"><span>Opened the tool you used last.</span>' +
    '<a href="' + homeHref() + '?all">See all tools →</a>' +
    '<button type="button" class="rn-close" aria-label="Dismiss">' + CLOSE_SVG + '</button></p>';
  const anchor = document.querySelector('.trust-strip');
  if (anchor) anchor.insertAdjacentHTML('afterend', html);
  else document.body.insertAdjacentHTML('afterbegin', html);
  const note = document.querySelector('.return-note');
  note.querySelector('.rn-close').addEventListener('click', function() { note.remove(); });
}

/**
 * Comparison Table: Contrasts Bharat Dev Tools against typical alternatives
 * using verified, tested features and privacy facts.
 */
function createComparisonTable() {
  if (document.querySelector('.bdt-comparison-section')) return;
  const here = normaliseToolPath(window.location.pathname);
  if (here === 'index' || here === 'about' || here === 'privacy' || here === 'feedback' || here.indexOf('test') > -1) {
    return;
  }

  let currentCat = null;
  const current = ALL_TOOLS_LIST.find(function(t) { return t.cat && normaliseToolPath(t.href) === here; });
  if (current) {
    currentCat = current.cat;
  } else {
    if (/resize|photo|signature|compress|image|favicon/i.test(here)) currentCat = 'image';
    else if (/qr|link|whatsapp|url/i.test(here)) currentCat = 'qr-links';
    else if (/json|diff|csv|yaml/i.test(here)) currentCat = 'json';
    else if (/calculator|time|date|gst|emi|bmi|percentage/i.test(here)) currentCat = 'calculators';
    else if (/base64|hash|uuid|jwt|crypto|security/i.test(here)) currentCat = 'security';
    else if (/lottie|color|gradient/i.test(here)) currentCat = 'design';
    else currentCat = 'developer';
  }

  const compData = COMPARISONS_BY_CAT[currentCat] || COMPARISONS_BY_CAT['developer'];
  if (!compData) return;

  if (!document.getElementById('bdt-comp-style')) {
    const style = document.createElement('style');
    style.id = 'bdt-comp-style';
    style.textContent = COMPARISON_TABLE_CSS;
    document.head.appendChild(style);
  }

  const rows = compData.features.map(function(item) {
    return '<tr>' +
      '<td>' + escapeHtmlText(item.name) + '</td>' +
      '<td class="bdt-col-highlight">' +
        '<div class="bdt-comp-cell">' +
          COMPARISON_CHECK_SVG +
          '<span>' + escapeHtmlText(item.bharatDevTools) + '</span>' +
        '</div>' +
      '</td>' +
      '<td>' +
        '<div class="bdt-comp-cell bdt-comp-competitor-val">' +
          COMPARISON_CROSS_SVG +
          '<span>' + escapeHtmlText(item.competitors) + '</span>' +
        '</div>' +
      '</td>' +
    '</tr>';
  }).join('');

  const html = '<section class="bdt-comparison-section" aria-labelledby="bdt-comp-heading">' +
    '<div class="bdt-comp-container">' +
      '<div class="bdt-comp-header">' +
        '<div class="bdt-comp-badge">' +
          COMPARISON_SHIELD_SVG +
          '<span>Feature &amp; Privacy Comparison</span>' +
        '</div>' +
        '<h2 id="bdt-comp-heading" class="bdt-comp-title">' + escapeHtmlText(compData.title) + '</h2>' +
        '<p class="bdt-comp-subtitle">' + escapeHtmlText(compData.subtitle) + '</p>' +
      '</div>' +
      '<div class="bdt-comp-table-wrapper">' +
        '<table class="bdt-comp-table">' +
          '<thead>' +
            '<tr>' +
              '<th scope="col" style="width:32%;">Feature / Capability</th>' +
              '<th scope="col" class="bdt-col-highlight" style="width:34%;">' +
                '<span class="bdt-live-dot" aria-hidden="true"></span>Bharat Dev Tools' +
              '</th>' +
              '<th scope="col" style="width:34%;">Typical Online Services</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>' +
      '</div>' +
    '</div>' +
  '</section>';

  const anchor = document.querySelector('.faq-section, #faq, .faqs, section[aria-labelledby*="faq"]');
  if (anchor) {
    anchor.insertAdjacentHTML('beforebegin', html);
  } else {
    const main = document.querySelector('main');
    if (main) {
      main.insertAdjacentHTML('beforeend', html);
    } else {
      const footer = document.querySelector('.site-footer, .all-tools-section');
      if (footer) {
        footer.insertAdjacentHTML('beforebegin', html);
      } else {
        document.body.insertAdjacentHTML('beforeend', html);
      }
    }
  }
}

// Load version and create footer
function initFooter() {
  createTrustBadge();
  createRelatedToolsBar();
  createContinueCard();
  createReturnNote();
  createComparisonTable();
  createAllToolsSection();
  // Get version from version.js (already loaded) or use default
  const version = (window.appVersion && window.appVersion.version) || '1.0';
  createFooter(version);
}

// Function to update footer version if it was already created
function updateFooterVersion() {
  const footerVersion = document.querySelector('.footer-copy small');
  if (footerVersion && window.appVersion && window.appVersion.version) {
    const currentYear = new Date().getFullYear();
    footerVersion.textContent = `Copyright © BharatDevTool ${currentYear} | v${window.appVersion.version}`;
  }
}

// Initialize footer when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  initFooter();
  
  // Also listen for version update event
  window.addEventListener('versionLoaded', updateFooterVersion);
  
  // Fallback: check version after a short delay
  setTimeout(() => {
    if (window.appVersion && window.appVersion.version !== '1.0') {
      updateFooterVersion();
    }
  }, 500);
  
  // Add analytics tracking for footer links after footer is created
  setTimeout(() => {
    if (typeof window.Analytics !== 'undefined') {
      // Track footer link clicks
      const footerLinks = document.querySelectorAll('.footer-links a');
      footerLinks.forEach(link => {
        link.addEventListener('click', function(e) {
          const linkText = this.textContent.trim();
          const linkHref = this.href;
          
          // Track the event
          if (typeof window.Analytics !== 'undefined') {
            window.Analytics.trackButtonClickFooterLink({
              page: window.getCurrentPageNameForAnalytics ? window.getCurrentPageNameForAnalytics() : 'Unknown',
              link_text: linkText,
              link_href: linkHref
            });
          }
          
          // For external links (target="_blank"), allow tracking before navigation
          // The event will be sent before the page unloads
          if (this.target === '_blank' || linkHref.startsWith('http')) {
            // Give a small delay to ensure event is sent
            e.preventDefault();
            setTimeout(() => {
              window.open(linkHref, this.target || '_self');
            }, 200);
          }
        });
      });
    }
  }, 100);
});
