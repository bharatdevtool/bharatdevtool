# Bharat Dev Tools

Free, privacy-first developer and everyday tools at [bharatdevtool.com](https://bharatdevtool.com): no sign-up, and everything runs in the browser. Proprietary, not open source.

Agent and contributor rules live in [CLAUDE.md](CLAUDE.md); SEO rules in [SEO_GUIDE.md](SEO_GUIDE.md); analytics events in [ANALYTICS.md](ANALYTICS.md).

## How the site is built

One static export (`out/`), deployed on Netlify ([netlify.toml](netlify.toml)), from two stacks:

| Stack | Where | Used for |
|---|---|---|
| Static HTML | `public/*.html`, `public/jsonformatter/`, `public/jsondiff/` | The original tools (JSON, QR, cURL, regex, image, cron, calculators…). Vanilla JS in `public/assets/js/`, shared `public/components/header.js` + `footer.js`, prebuilt Tailwind CSS. |
| Next.js (App Router, static export) | `src/app/<slug>/` → `/<slug>` | Newer tools: PDF suite, Lottie tools, document scanner, OCR, passport photo, QuickDrop, and the category hubs (`/pdf-tools`, `/image-tools`, …). |

- [`src/config/tools.ts`](src/config/tools.ts) registers every tool on both stacks (⌘K search, footer, related tools, `llms.txt`).
- [`src/config/hubs.ts`](src/config/hubs.ts) defines the category pages; [`src/config/faqs.ts`](src/config/faqs.ts) the FAQs of Next.js tools (static pages keep theirs in their HTML).
- `public/sitemap.xml` and `public/components/footer.js` are hand-maintained; tests fail when they drift from the registry.
- Generated landing pages (Resize Image to KB, QR, JSON→code, cron) come from templates via `pnpm gen:pages` (see `scripts/`).
- Large runtimes are self-hosted so files never leave the browser: `public/ocr` (Tesseract), `public/bg` (onnxruntime + passport photo models), `public/avif` (AVIF encoder), `public/fonts/pdf`.

## Commands

Use `pnpm` only.

```bash
pnpm dev            # static CSS + Next dev server on :3000
pnpm css:static:watch  # rebuild static-page Tailwind while editing public/
pnpm exec tsc --noEmit --skipLibCheck
pnpm lint
pnpm test           # Vitest: logic, SEO, sitemap/footer/registry sync, privacy, static pages
pnpm build          # static export to out/
pnpm start          # serve out/ locally
pnpm gen:pages      # regenerate the templated landing pages
pnpm indexnow /<slug>  # after a deploy: tell Bing & co. about new URLs
```

## Releases

The version lives in `package.json`, `src/config/site.ts` and `public/version.json` (`tests/version.test.ts` keeps them in step). Work happens on a `release/<yyyy-mm>` branch; open a PR to `main`, check the Netlify deploy preview, then merge.

## Privacy

1. No server relays: user input and files never leave the browser. There are no API routes or databases.
2. No third-party generation APIs: QR, PDF, OCR, image and AI work all run on local libraries.
3. Analytics (GA4) and error reports (Sentry) carry fixed labels and counts only, never user input, file names or contents (`tests/privacy.test.ts`). Analytics is off on localhost.

---

## ⚖️ Feature & Privacy Comparison Standards (Advantages Table)

Every tool and the homepage include a **Feature & Privacy Comparison Table** contrasting Bharat Dev Tools against typical cloud-based alternatives.

### 1. The Core Principle: Never Assume Features
> [!IMPORTANT]
> **Every row in the comparison table must reflect verified, tested codebase capabilities.**
> Never assume a feature exists or make speculative claims. Every green checkmark (<span style="color:#059669;">✔</span>) must be backed by concrete implementation:
> - **PDF Tools**: Local WebAssembly (`pdf-lib`), zero upload, client-side PII regex detection, 0-byte retention.
> - **QuickDrop**: Direct WebRTC P2P datachannels, 64KB chunk streaming with backpressure, receiver authorization prompt, no cloud storage.
> - **JSON & Data**: In-browser client parsing, BigInt 64-bit precision preservation, syntax auto-repair (trailing commas, unquoted keys), spreadsheet grid view with CSV export, native File System API (`Ctrl+S`).
> - **Image Tools**: HTML5 Canvas & Web Workers, parallel batch processing, granular 1%–100% quality slider, WebP/JPG/PNG conversion.
> - **QR & Links**: Permanent static QR codes (zero expiration dates), zero forced watermarks, direct destination payload without tracking redirects, vector SVG and 4096px PNG.
> - **Encode & Security**: Native W3C Web Crypto API, secret keys never leave browser memory, 0 network requests, RFC compliance.
> - **Calculators & Time**: Real-time recalculation on every keystroke, full amortization schedules with CSV export, distraction-free UI with zero popups or ads.
> - **Design & Animation**: Hardware-accelerated local WebAssembly Canvas/SVG playback, zero intellectual property leaks.

---

### 2. Implementation Rules for New Pages

#### A. Next.js App Router Tools (`src/app/`)
- **Automated via Layout**: All Next.js tools using `ToolLayout` (`src/components/layout/ToolLayout.tsx`) automatically render `<ComparisonTable toolId={tool.id} category={tool.category} />` directly above the FAQ section.
- **Data Source**: Defined in [`src/components/ui/ComparisonTable.tsx`](src/components/ui/ComparisonTable.tsx).
- **Adding a new Next.js Tool**:
  1. Register the tool in `src/config/tools.ts`.
  2. Wrap the page with `<ToolLayout tool={tool}>...</ToolLayout>`.
  3. The layout automatically displays the verified category comparison table (or tool-specific override if provided).

#### B. Static HTML Tool Pages (`public/*.html`)
- **Automated via Footer**: All static HTML tools load `public/components/footer.js`.
- **Dynamic Insertion**: `createComparisonTable()` automatically detects the current tool and category (`json`, `image`, `qr-links`, `developer`, `security`, `calculators`, `design`) and injects the comparison table right above `<section class="faq-section" id="faq">` (or before `</main>`).
- **Adding a new Static Tool**:
  1. Add the tool to `ALL_TOOLS_LIST` in `public/components/footer.js` and `TOOLS` in `src/config/tools.ts`.
  2. Ensure `<script src="components/footer.js"></script>` is included at the bottom of the page.
  3. Include a `<section class="faq-section" id="faq">` on the page — the table will automatically inject before it.

#### C. Home Page (`public/index.html`)
- **Platform Advantages**: The homepage features an overarching **Platform Advantages** table right above the FAQ section, comparing Bharat Dev Tools' overall architecture (in-browser compute, 0-byte retention, RAM-bounded limits, zero watermarks, 1-click access) against typical online utility sites.

---

### 3. Icon & Code Quality Rules
- **No Raw Emoji Glyphs**: Automated tests (`tests/static-pages.test.ts`) forbid raw emoji characters in visible markup or shared scripts. Always use vector SVG icons (`<svg class="bdt-i">...`) or standard text symbols.
- **Theme Adaptability**: All comparison table elements must support both light and dark themes using `.bdt-comparison-section`, `.bdt-comp-table`, `.bdt-col-highlight`, `.bdt-icon-check`, and `.bdt-icon-cross`.
- **Verification Command**:
  ```bash
  npx vitest run tests/static-pages.test.ts tests/seo.test.ts
  ```
