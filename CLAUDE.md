# CLAUDE.md — Agent & Developer Instructions

> **Project:** Bharat Dev Tools ([bharatdevtool.com](https://bharatdevtool.com))  
> **Repository Nature:** Proprietary commercial developer utility platform (NOT open source).  
> **Core Mission:** "Free developer tools, no sign-up, privacy-first, blazing fast."

---

## 1. Quick Reference & Commands

Always use **`pnpm`** as the package manager (never `npm` or `yarn`):

```bash
# Start local dev server (Turbopack, port 3000)
pnpm dev

# Type check across all TypeScript code
pnpm exec tsc --noEmit --skipLibCheck

# Compile production build (static export to out/: public/ HTML + Next.js routes)
pnpm build

# Serve compiled production build locally
pnpm start

# Run ESLint
pnpm lint

# Run unit + SEO/navigation consistency tests (Vitest)
pnpm test
```

---

## 1.1. Hybrid Architecture (read first)

The site is a **hybrid**: two stacks served from one static export (`out/`), deployed on Netlify (`netlify.toml`).

| Stack | Where | What |
|---|---|---|
| **Static HTML tools** | `public/*.html`, `public/jsondiff/`, `public/jsonformatter/` | The original, highly optimised tools. Vanilla JS, CodeMirror, shared `public/components/header.js` + `footer.js`, `public/assets/js/analytics.js`, Sentry Loader Script. SEO (title, meta, FAQ, JSON-LD) lives inside each HTML file. |
| **Next.js tools** | `src/app/<slug>/` → `/<slug>` (e.g. `/compress-pdf`, `/pdf-editor`) | New tools only (Lottie tools and the PDF suite). SEO, FAQ and JSON-LD come from the registry via `ToolLayout`. |

Rules:
- **Never port an existing HTML tool to Next.js** unless it has been benchmarked as at least as fast. New tools may use either stack.
- `src/config/tools.ts` registers **every** tool on both stacks (it drives the Next.js footer, related tools and ⌘K search). `legacy` is derived from the route: routes ending in `.html` or `/` are static HTML pages; clean paths (`/pdf-editor`) are Next.js pages. Next.js tools live at the site root (no `/tools/` prefix; old `/tools/*` links 301 in `netlify.toml`).
- `public/components/footer.js` (`ALL_TOOLS_LIST`) is the HTML-side tool list. Tests fail if it drifts from the registry.
- `public/sitemap.xml` is a hand-maintained static file shared by both stacks. Tests fail if a tool or HTML page is missing.
- `/` (`public/index.html`) is the tool directory (the old `tools.html`; `/tools` and `/tools.html` 301 to it). The JSON Formatter lives only at `/jsonformatter/`.
- Sentry: both stacks use the same Sentry Loader Script; Next.js code reports via `src/lib/monitoring/errorReporting.ts`.
- Static pages get Tailwind from `/assets/css/tailwind.css`, built by `pnpm css:static` (Tailwind 3.4.17 as `tailwindcss3`, scanning `public/`) before `pnpm dev` and `pnpm build`. It is generated and not committed. While editing static pages, run `pnpm css:static:watch` so new classes show up. Never add the Tailwind CDN script back.
- Category pages (`/pdf-tools`, `/lottie-tools`, …) come from `src/config/hubs.ts`, one `src/app/<slug>/page.tsx` each. Category links (breadcrumbs, "All … →", footer tiles) go to them, never to `/#cat=` (Google ignores `#`). A new category needs a hub, a footer.js `hub:` and a homepage `.hub-links` entry (tested).

---

## 2. Core Architectural Principles (Non-Negotiable)

### 2.1. 100% Client-Side Privacy
- **Zero Server Relays**: User payloads (JSON, cURL strings, Base64, passwords, regex, QR text) must **NEVER** leave the browser.
- **No Third-Party APIs**: Never use external third-party web generation endpoints (e.g., `api.qrserver.com`). Always use offline client-side libraries (`qrcode`, `jsqr`, Web Crypto API).
- **Zero Server-Side Actions**: Every route is pre-rendered statically (`output: 'export'`). There are no server-side API handlers or databases.
- **Telemetry Never Carries Payloads**: GA4 events and Sentry reports may only contain fixed labels and counts — never user input, file names, or file contents.

### 2.2. Strict DRY Architecture
1. **Single Source of Truth (`src/config/tools.ts`)**:
   - Every tool in the application is registered in `TOOLS`.
   - Route paths, labels, categories, descriptions, and search keywords are defined here and only here.
   - Breadcrumbs, related tools, search indexing, and SEO meta tags consume this central registry.
2. **Pure Logic in `src/lib/`**:
   - All business logic of Next.js tools (PDF, Lottie, image, scan, QuickDrop) lives in pure functions under `src/lib/`. Static HTML tools keep theirs in `public/assets/js/`.
   - Pure functions must have **zero UI dependencies** (no React hooks, no DOM manipulation).
3. **Reusable UI Components in `src/components/ui/`**:
   - Reuse standard primitives: `CodeEditor`, `OutputPane`, `CommandPalette`, `CopyButton`, `SegmentedTabs`, `ErrorMessage`, `ToolIcon`.
   - Never implement ad-hoc custom textareas or duplicate copy buttons inside tool pages.
4. **Tool Wrapper (`src/components/layout/ToolLayout.tsx`)**:
   - Every **Next.js** tool page must be wrapped with `<ToolLayout toolId="...">`. It automatically renders breadcrumbs, title, category pill, client-side privacy badge, share button, and related tools.

### 2.3. Technical SEO & Registration Standards
Every new tool page MUST follow the rules in `SEO_GUIDE.md`:
1. **Title**: $\le 60$ characters, branded once (`| Bharat Dev Tools`).
2. **Meta Description**: Strictly 140–160 characters, highlights client-side in-browser processing.
3. **Social Sync**: `og:title` / `twitter:title` must match `<title>`; `og:description` / `twitter:description` must match `<meta name="description">`.
4. **Error Keywords & FAQs**: Incorporate specific developer error messages into keywords and FAQs. Visible FAQs and `FAQPage` JSON-LD schema must match word-for-word.
5. **The 4 Sync Points**: `src/config/tools.ts`, `public/components/footer.js`, `public/sitemap.xml`, and `public/index.html`.
6. **Automated Verification**: `npx vitest run tests/seo.test.ts tests/static-pages.test.ts` must pass with 0 failures before committing.

---

## 3. Directory Layout

```
d:\Projects\bharatdevtool\
├── .agents/            # Architecture specifications, design system tokens, ADRs & agent skills
│   ├── arch/           # Technical architecture & design system tokens
│   ├── decisions/      # Architecture Decision Records (ADRs)
│   ├── docs/           # Preserved documentation (SEO, Analytics, Optimization)
│   └── skills/         # Agent skills (frontend-design, ui-ux-pro-max)
├── public/             # Static HTML tools, shared header/footer JS, assets, sitemap.xml, robots.txt
├── src/
│   ├── app/            # Next.js App Router (one folder per Next.js tool, at the root: app/<slug>/)
│   ├── components/     # UI components (ui/ and layout/)
│   ├── config/         # Single source of truth (tools.ts, site.ts, seo.ts)
│   └── lib/            # Pure logic for Next.js tools (pdf, lottie, image, scan, quickdrop…)
├── CLAUDE.md           # Instructions for AI agents and developers
├── next.config.ts      # Next.js configuration
├── package.json        # Dependencies and scripts
├── pnpm-lock.yaml      # Deterministic package lockfile
├── postcss.config.mjs  # PostCSS Tailwind v4 plugin config
└── tsconfig.json       # TypeScript configuration
```

---

## 4. UI/UX & Design System Standards

- **Aesthetic Direction**: High-performance Developer Studio (Linear, Raycast, Vercel design language).
- **Color Tokens**:
  - Dark Mode: Background Obsidian (`#090E17`), Cards Slate-900 (`#0F172A`), Borders (`#1E293B`).
  - Light Mode: Background Slate-50 (`#F8FAFC`), Cards Pure White (`#FFFFFF`), Borders (`#E2E8F0`).
  - Primary Action: Dev Focus Blue (`#3B82F6` in dark, `#2563EB` in light).
  - Accent / Privacy: Emerald (`#10B981`).
- **Icons**:
  - Use **`lucide-react`** exclusively.
  - **Never use raw unicode emojis** as interface icons (e.g., no 📋, ⚙️, 🚀 in place of SVG vector icons).
- **Dedicated 12px Permanent Scrollbars**:
  - All scrolling panels must use `.developer-scrollbar` with `scrollbar-gutter: stable;` to ensure scrollbar tracks are visible and permanent.
- **Screen-Height Dual-Pane Layout**:
  - Dual-pane tools (e.g. JSON Formatter, Base64, URL Encoder) must use fixed screen height: `h-[calc(100vh-270px)] min-h-[520px]`.
  - Inner flex children must have `min-h-0` and `h-full` to prevent content from expanding the outer container. The outer web page should not scroll while the user navigates inside the tool editors.
- **Paste Behavior**:
  - Text editors must clamp scroll position to **Line 1 (`scrollTop = 0`)** when pasting large payloads to prevent jumping to the middle/end.

---

## 5. Adding a New Tool Workflow

When creating a new **Next.js** tool:
1. **Register the tool** in `src/config/tools.ts` with `id`, `label`, `category`, `description` (140–160 chars), `route` (`/<slug>`, short and keyword-first, e.g. `/compress-pdf`), and `keywords`.
2. **Add icon mapping** in `src/components/ui/ToolIcon.tsx`.
3. **Write pure business logic** in `src/lib/<category>/`.
4. **Write FAQs** (3–5 entries) in `src/config/faqs.ts`. `ToolLayout` renders them as a visible FAQ section and FAQPage JSON-LD.
5. **Create route & client component**:
   - `src/app/<slug>/page.tsx` (Server Component with `generateToolMetadata('<tool-id>')`).
   - `src/app/<slug>/<ToolName>Client.tsx` (Client Component using `ToolLayout`).
6. **Track key actions** with `analytics.track(ANALYTICS_EVENTS.X)` — add the constant to `ANALYTICS_EVENTS` in `src/config/site.ts`.
7. **Add it to navigation and the sitemap**: `public/components/footer.js` (`ALL_TOOLS_LIST`), the homepage `public/index.html` (a tool card **and** an entry in its JSON-LD `ItemList`), and `public/sitemap.xml`. `/llms.txt` is generated from the registry automatically. After the deploy is live, run `pnpm indexnow /<slug>` to tell Bing and other IndexNow engines.
8. **Verify**: `pnpm exec tsc --noEmit --skipLibCheck`, `pnpm test` (enforces FAQs, title ≤ 60 chars, description 140–160 chars, sitemap and footer coverage), and `pnpm build`.

**Resize Image to KB landing pages** (`resize-image-to-20kb.html`, `upsc-photo-signature-resize.html`, …) are generated: `public/resize-image-to-kb.html` is the template (its `<!-- kb:… -->` regions are replaced per page), page text lives in `scripts/kb-pages.mjs`, exam limits in `public/assets/js/exam-presets.js`, and the UI in `public/assets/js/resize-to-kb-page.js`. After editing any of them run `pnpm gen:pages` (it also adds new pages to the sitemap); `tests/kb-pages.test.ts` fails on stale pages. The QR generator works the same way: `public/qr-generator-free.html` is the template for `visiting-card-qr-code.html` etc., page text in `scripts/qr-pages.mjs`, checked by `tests/qr-pages.test.ts`. These pages carry `<meta name="bdt:variant-of">` and are not separate registry entries.

When adding a **static HTML** tool: create `public/<id>.html` from an existing tool page (header.js, footer.js, analytics.js, Sentry loader, canonical, OG, JSON-LD, FAQPage), then do step 1 (route `/<id>.html`), step 2 and step 7. `pnpm test` fails until all three are done.

Never merge to `main` without checking the Netlify deploy preview.

---

## 6. Deep Context & Architecture Documentation (`.agents/`)

When working on complex features, refactoring, or design system tokens, refer to [`.agents/`](file:///d:/Projects/bharatdevtool/.agents/):
- **Design System Tokens & Typography**: [`.agents/arch/design-system.md`](file:///d:/Projects/bharatdevtool/.agents/arch/design-system.md)
- **Technical Architecture & Flow**: [`.agents/arch/overview.md`](file:///d:/Projects/bharatdevtool/.agents/arch/overview.md) & [`.agents/arch/data-flow.md`](file:///d:/Projects/bharatdevtool/.agents/arch/data-flow.md)
- **Architectural Decision Records (ADRs)**: [`.agents/decisions/`](file:///d:/Projects/bharatdevtool/.agents/decisions/)
- **Preserved SEO, Analytics & Optimization Guides**: [`.agents/docs/`](file:///d:/Projects/bharatdevtool/.agents/docs/)

