import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { TOOLS, TOOL_CATEGORIES, CATEGORY_SLUGS } from '@/config/tools';
import { TOOL_FAQS } from '@/config/faqs';
import { SITE } from '@/config/site';
import { generateToolMetadata, generateToolJsonLd, getToolTitle } from '@/config/seo';

// The sitemap is a static file: legacy HTML tools and Next.js tools share it.
const PUBLIC_DIR = join(process.cwd(), 'public');
const sitemapUrls = [...readFileSync(join(PUBLIC_DIR, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const toUrl = (route: string) => `${SITE.url}${route}`;

// Legacy tools are static HTML pages: their title, description and FAQ live in
// the HTML file, so the Next.js metadata rules below apply only to Next.js tools.
const NEXT_TOOLS = TOOLS.filter((t) => !t.legacy);

describe('SEO registry', () => {
  it('gives every Next.js tool at least three FAQs', () => {
    for (const tool of NEXT_TOOLS) {
      expect(TOOL_FAQS[tool.id]?.length ?? 0, tool.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('has no FAQs for unknown tools', () => {
    const ids = new Set(TOOLS.map((t) => t.id));
    expect(Object.keys(TOOL_FAQS).filter((id) => !ids.has(id))).toEqual([]);
  });

  it('keeps no FAQs for static HTML tools (their FAQs live in the HTML file; these would only bloat every tool page)', () => {
    const legacy = new Set(TOOLS.filter((t) => t.legacy).map((t) => t.id));
    expect(Object.keys(TOOL_FAQS).filter((id) => legacy.has(id))).toEqual([]);
  });

  it('keeps every full page title within 60 characters and brands it once', () => {
    for (const tool of NEXT_TOOLS) {
      const title = `${getToolTitle(tool)} | ${SITE.name}`;
      expect(title.length, title).toBeLessThanOrEqual(60);
      expect(getToolTitle(tool)).not.toContain(SITE.name);
    }
  });

  it('keeps descriptions between 140 and 160 characters', () => {
    for (const tool of NEXT_TOOLS) {
      expect(tool.description.length, tool.id).toBeGreaterThanOrEqual(140);
      expect(tool.description.length, tool.id).toBeLessThanOrEqual(160);
    }
  });

  it('gives every tool its own generated link-preview image', async () => {
    const meta = generateToolMetadata('compress-pdf');
    const images = meta.openGraph?.images as { url: string; width: number; height: number }[];
    expect(images[0]).toMatchObject({ url: `${SITE.url}/og/compress-pdf.png`, width: 1200, height: 630 });
    const { generateStaticParams } = await import('@/app/og/[id]/route');
    const ids = generateStaticParams().map((p) => p.id);
    for (const t of TOOLS) expect(ids, t.id).toContain(`${t.id}.png`);
  });

  it('emits WebApplication, BreadcrumbList and FAQPage structured data', () => {
    const types = generateToolJsonLd('lottie-player').map((s) => s['@type']);
    expect(types).toEqual(['WebApplication', 'BreadcrumbList', 'FAQPage']);
  });

  it('lists every registered tool route in the sitemap', () => {
    for (const tool of TOOLS) expect(sitemapUrls, tool.id).toContain(toUrl(tool.route));
  });

  it('lists every static HTML page in the sitemap', () => {
    const pages = readdirSync(PUBLIC_DIR).filter((f) => f.endsWith('.html') && f !== 'index.html');
    for (const page of pages) expect(sitemapUrls, page).toContain(`${SITE.url}/${page}`);
  });

  it('has no duplicate sitemap entries', () => {
    expect(new Set(sitemapUrls).size).toBe(sitemapUrls.length);
  });

});

describe('Shared navigation', () => {
  const footerJs = readFileSync(join(PUBLIC_DIR, 'components', 'footer.js'), 'utf8');
  const footerHrefs = [...footerJs.matchAll(/href: '([^']+)'/g)].map((m) => m[1]).filter((h) => !h.startsWith('http'));
  const toFooterHref = (route: string) => route.replace(/^\//, '');

  it('lists every registered tool in the static HTML footer', () => {
    for (const tool of TOOLS) expect(footerHrefs, tool.id).toContain(toFooterHref(tool.route));
  });

  it('registers every tool the static HTML footer links to', () => {
    const routes = TOOLS.map((t) => toFooterHref(t.route));
    for (const href of footerHrefs) expect(routes, href).toContain(href);
  });

  it('gives every tool page in public/ a registry entry', () => {
    const nonTools = ['about.html', 'privacy.html', 'feedback.html', 'simple-qr.html'];
    // Landing-page variants of a registered tool (e.g. resize-image-to-20kb.html) point at it instead.
    const isVariant = (f: string) => /<meta name="bdt:variant-of" content="[^"]+">/.test(readFileSync(join(PUBLIC_DIR, f), 'utf8'));
    const pages = readdirSync(PUBLIC_DIR).filter((f) => f.endsWith('.html') && f !== 'index.html' && !nonTools.includes(f) && !isVariant(f));
    const routes = TOOLS.map((t) => t.route);
    for (const page of pages) expect(routes, page).toContain(`/${page}`);
  });

  it('puts every footer entry in the same category as the registry', () => {
    const entries = [...footerJs.matchAll(/href: '([^']+)', cat: '([^']+)'/g)];
    expect(entries.length).toBe(TOOLS.length);
    for (const [, href, cat] of entries) {
      const tool = TOOLS.find((t) => toFooterHref(t.route) === href);
      expect(tool, href).toBeDefined();
      expect(cat, href).toBe(CATEGORY_SLUGS[tool!.category]);
    }
  });
});

describe('Tool categories', () => {
  const slugs = TOOL_CATEGORIES.map((c) => CATEGORY_SLUGS[c]);
  const footerJs = readFileSync(join(PUBLIC_DIR, 'components', 'footer.js'), 'utf8');
  const toolsHtml = readFileSync(join(PUBLIC_DIR, 'index.html'), 'utf8');

  it('uses the same category ids, in the same order, in footer.js and the homepage', () => {
    const footerBlock = footerJs.slice(footerJs.indexOf('const TOOL_CATEGORIES'), footerJs.indexOf('];', footerJs.indexOf('const TOOL_CATEGORIES')));
    expect([...footerBlock.matchAll(/id: '([^']+)'/g)].map((m) => m[1])).toEqual(slugs);
    const labelsBlock = toolsHtml.slice(toolsHtml.indexOf('const CATEGORY_LABELS'), toolsHtml.indexOf('};', toolsHtml.indexOf('const CATEGORY_LABELS')));
    expect([...labelsBlock.matchAll(/^\s+'?([a-z-]+)'?: '/gm)].map((m) => m[1])).toEqual(slugs);
  });

  it('gives every homepage card a known category', () => {
    const cats = [...toolsHtml.matchAll(/class="feature-card" data-category="([^"]+)"/g)].map((m) => m[1]);
    expect(cats.length).toBe(TOOLS.length);
    for (const c of cats) expect(slugs).toContain(c);
  });

  it('has no empty category', () => {
    for (const c of TOOL_CATEGORIES) expect(TOOLS.some((t) => t.category === c), c).toBe(true);
  });
});

// The homepage (public/index.html) is the tool directory: one card per tool plus
// an ItemList in its structured data, both hand-written, so check them against the registry.
describe('Homepage tool directory', () => {
  const home = readFileSync(join(PUBLIC_DIR, 'index.html'), 'utf8');
  const routes = TOOLS.map((t) => t.route);
  const cardHrefs = [...home.matchAll(/<a href="([^"]+)" class="feature-btn"/g)]
    .map((m) => m[1])
    .filter((h) => !h.startsWith('http'))
    .map((h) => (h.startsWith('/') ? h : `/${h}`));

  it('has a card linking to every registered tool, and no card for an unknown page', () => {
    expect([...cardHrefs].sort()).toEqual([...routes].sort());
  });

  it('lists every registered tool in the ItemList structured data', () => {
    const ld = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
    const list = ld['@graph'].find((n: { '@type': string }) => n['@type'] === 'ItemList');
    const urls = list.itemListElement.map((i: { url: string }) => i.url);
    expect([...urls].sort()).toEqual(TOOLS.map((t) => toUrl(t.route)).sort());
    expect(list.numberOfItems).toBe(TOOLS.length);
  });

  it('has one h1 and FAQ structured data that matches the visible FAQ', () => {
    expect(home.match(/<h1[\s>]/g)?.length).toBe(1);
    const ld = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
    const faq = ld['@graph'].find((n: { '@type': string }) => n['@type'] === 'FAQPage');
    const visible = [...home.matchAll(/<button class="faq-question"[^>]*>\s*<span>([^<]+)<\/span>/g)].map((m) => m[1]);
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(visible);
  });
});


describe('llms.txt', () => {
  it('links every registered tool by its canonical URL', async () => {
    const { buildLlmsTxt } = await import('@/lib/seo/llms');
    const txt = buildLlmsTxt();
    expect(txt.startsWith(`# ${SITE.name}\n`)).toBe(true);
    for (const tool of TOOLS) expect(txt, tool.id).toContain(`](${toUrl(tool.route)})`);
  });
});

describe('Landing-page variants (src/config/variants.ts)', () => {
  it('keeps ids and routes unique and separate from tool routes', async () => {
    const { VARIANTS } = await import('@/config/variants');
    const routes = VARIANTS.map((v) => v.route);
    expect(new Set(VARIANTS.map((v) => v.id)).size).toBe(VARIANTS.length);
    expect(new Set(routes).size).toBe(routes.length);
    for (const r of routes) expect(TOOLS.map((t) => t.route), r).not.toContain(r);
  });

  it('points every variant at a Next.js tool and lists it in the sitemap', async () => {
    const { VARIANTS } = await import('@/config/variants');
    for (const v of VARIANTS) {
      const parent = TOOLS.find((t) => t.id === v.parentToolId);
      expect(parent && !parent.legacy, v.id).toBe(true);
      expect(sitemapUrls, v.id).toContain(toUrl(v.route));
    }
  });

  it('gives every variant a unique title (≤ 60), description (140–160) and at least three FAQs', async () => {
    const { VARIANTS } = await import('@/config/variants');
    const { getVariantTitle } = await import('@/config/seo');
    const toolTitles = TOOLS.map((t) => getToolTitle(t));
    const titles = VARIANTS.map((v) => getVariantTitle(v));
    expect(new Set(titles).size).toBe(titles.length);
    for (const v of VARIANTS) {
      const title = `${getVariantTitle(v)} | ${SITE.name}`;
      expect(title.length, title).toBeLessThanOrEqual(60);
      expect(toolTitles, v.id).not.toContain(getVariantTitle(v));
      expect(v.description.length, v.id).toBeGreaterThanOrEqual(140);
      expect(v.description.length, v.id).toBeLessThanOrEqual(160);
      expect(v.faqs.length, v.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('emits self-canonical metadata and WebApplication, BreadcrumbList and FAQPage data', async () => {
    const { VARIANTS } = await import('@/config/variants');
    const { generateVariantMetadata, generateVariantJsonLd } = await import('@/config/seo');
    for (const v of VARIANTS) {
      const meta = generateVariantMetadata(v.id);
      expect(meta.alternates?.canonical, v.id).toBe(toUrl(v.route));
      expect(meta.openGraph?.description, v.id).toBe(v.description);
      expect(generateVariantJsonLd(v.id).map((s) => s['@type'])).toEqual(['WebApplication', 'BreadcrumbList', 'FAQPage']);
    }
  });
});

// Category hub pages (src/config/hubs.ts): the crawlable pages behind every
// "All PDF tools →" link, the footer category tiles and the homepage hub links.
describe('Category hubs (src/config/hubs.ts)', async () => {
  const { HUBS, CATEGORY_HUB, getHub, hubTools, hubPopular } = await import('@/config/hubs');
  const { generateHubMetadata, generateHubJsonLd } = await import('@/config/seo');
  const { VARIANTS } = await import('@/config/variants');
  const { existsSync } = await import('node:fs');
  const footerJs = readFileSync(join(PUBLIC_DIR, 'components', 'footer.js'), 'utf8');
  const home = readFileSync(join(PUBLIC_DIR, 'index.html'), 'utf8');

  it('keeps ids and routes unique and clear of tool and variant routes', () => {
    expect(new Set(HUBS.map((h) => h.id)).size).toBe(HUBS.length);
    expect(new Set(HUBS.map((h) => h.route)).size).toBe(HUBS.length);
    const taken = [...TOOLS.map((t) => t.route), ...VARIANTS.map((v) => v.route)];
    for (const h of HUBS) {
      expect(h.route, h.id).toMatch(/^\/[a-z0-9-]+$/);
      expect(taken, h.id).not.toContain(h.route);
    }
  });

  it('gives every hub a title (≤ 60 with the brand), a 140–160 character description and at least three FAQs', () => {
    for (const h of HUBS) {
      expect(`${h.title} | ${SITE.name}`.length, h.id).toBeLessThanOrEqual(60);
      expect(h.description.length, h.id).toBeGreaterThanOrEqual(140);
      expect(h.description.length, h.id).toBeLessThanOrEqual(160);
      expect(h.faqs.length, h.id).toBeGreaterThanOrEqual(3);
    }
    expect(new Set(HUBS.map((h) => h.title)).size).toBe(HUBS.length);
  });

  it('gives every category a hub that lists all of its tools', () => {
    for (const c of TOOL_CATEGORIES) {
      const hub = getHub(CATEGORY_HUB[c]);
      expect(hub, c).toBeDefined();
      const ids = hubTools(hub!).map((t) => t.id);
      for (const t of TOOLS.filter((x) => x.category === c)) expect(ids, `${c}: ${t.id}`).toContain(t.id);
    }
  });

  it('lists only registered tools and links only to pages that exist', () => {
    for (const h of HUBS) {
      expect(hubTools(h).length, h.id).toBeGreaterThan(0);
      if (h.toolIds) expect(hubTools(h).length, h.id).toBe(h.toolIds.length);
      for (const link of h.extraLinks ?? []) expect(existsSync(join(PUBLIC_DIR, link.route)), link.route).toBe(true);
      for (const link of hubPopular(h)) expect(sitemapUrls, `${h.id}: ${link.route}`).toContain(toUrl(link.route));
    }
  });

  it('lists every hub in the sitemap and on the homepage', () => {
    for (const h of HUBS) {
      expect(sitemapUrls, h.id).toContain(toUrl(h.route));
      expect(home, h.id).toContain(`<a href="${h.route}">`);
    }
  });

  it('links the static footer category tiles to the same hubs', () => {
    const block = footerJs.slice(footerJs.indexOf('const TOOL_CATEGORIES'), footerJs.indexOf('];', footerJs.indexOf('const TOOL_CATEGORIES')));
    const pairs = [...block.matchAll(/id: '([^']+)', label: '[^']+', hub: '([^']+)'/g)].map((m) => [m[1], m[2]]);
    expect(pairs.length).toBe(TOOL_CATEGORIES.length);
    for (const c of TOOL_CATEGORIES) expect(pairs, c).toContainEqual([CATEGORY_SLUGS[c], getHub(CATEGORY_HUB[c])!.route.slice(1)]);
  });

  it('emits self-canonical metadata and CollectionPage, BreadcrumbList and FAQPage data that match', () => {
    for (const h of HUBS) {
      const meta = generateHubMetadata(h.id);
      expect(meta.alternates?.canonical, h.id).toBe(toUrl(h.route));
      const types = generateHubJsonLd(h.id).map((s) => s['@type']);
      expect(types, h.id).toEqual(['CollectionPage', 'BreadcrumbList', 'FAQPage']);
      const list = (generateHubJsonLd(h.id)[0].mainEntity as { itemListElement: { url: string }[] }).itemListElement;
      expect(list.map((i) => i.url), h.id).toEqual(hubTools(h).map((t) => toUrl(t.route)));
    }
  });
});

describe('Brand structured data', () => {
  const home = readFileSync(join(PUBLIC_DIR, 'index.html'), 'utf8');
  const graph = JSON.parse(home.match(/<script type="application\/ld\+json">\s*(\{[\s\S]*?"@graph"[\s\S]*?\})\s*<\/script>/)![1])['@graph'];
  const org = graph.find((n: { '@type': string }) => n['@type'] === 'Organization');
  const site = graph.find((n: { '@type': string }) => n['@type'] === 'WebSite');

  it('names the brand the same way in site.ts and the homepage Organization and WebSite', () => {
    expect(org.name).toBe(SITE.name);
    expect(site.name).toBe(SITE.name);
    expect(org.alternateName).toEqual(SITE.alternateNames);
    expect(site.alternateName).toEqual(SITE.alternateNames);
    expect(org.sameAs).toEqual(SITE.sameAs);
  });

  it('links each tool page to the same Organization by @id', () => {
    const app = generateToolJsonLd(TOOLS.find((t) => !t.legacy)!.id)[0] as { creator: { '@id': string } };
    expect(app.creator['@id']).toBe(org['@id']);
  });
});

describe('Category hub routes', () => {
  it('has a page file for every hub (src/app/<slug>/page.tsx)', async () => {
    const { HUBS } = await import('@/config/hubs');
    const { existsSync } = await import('node:fs');
    for (const h of HUBS) {
      const file = join(process.cwd(), 'src', 'app', h.route.slice(1), 'page.tsx');
      expect(existsSync(file), file).toBe(true);
      expect(readFileSync(file, 'utf8'), h.id).toContain(`generateHubMetadata('${h.id}')`);
    }
  });
});
