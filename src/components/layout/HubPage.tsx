import React from 'react';
import { ChevronDown, ChevronRight, ShieldCheck } from 'lucide-react';
import { HUBS, getHub, hubPopular, hubTools } from '@/config/hubs';
import { generateHubJsonLd } from '@/config/seo';
import ToolIcon from '@/components/ui/ToolIcon';

/** Category landing page (/pdf-tools, /lottie-tools, …): every tool of the category, popular presets and FAQs. */
export default function HubPage({ hubId }: { hubId: string }) {
  const hub = getHub(hubId);
  if (!hub) throw new Error(`HubPage: unknown hub "${hubId}"`);
  const tools = hubTools(hub);
  const popular = hubPopular(hub);
  const others = HUBS.filter((h) => h.id !== hub.id);
  // Escape '<' so content can never close the script tag early
  const jsonLd = JSON.stringify(generateHubJsonLd(hub.id)).replace(/</g, '\\u003c');

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-6 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <nav className="mb-4 flex items-center gap-1.5 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <a href="/" className="hover:text-foreground transition-colors">
          Tools
        </a>
        <ChevronRight className="w-3.5 h-3.5 opacity-50" />
        <span className="text-foreground font-semibold">{hub.label}</span>
      </nav>

      <header className="mb-6 pb-6 border-b border-border">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Free {hub.label}</h1>
        <p className="mt-2 max-w-3xl text-sm sm:text-base leading-relaxed text-muted-foreground">{hub.intro}</p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="h-4 w-4" /> {tools.length} free tools · No sign-up · Files never leave your browser
        </p>
      </header>

      <section aria-labelledby="hub-tools-heading">
        <h2 id="hub-tools-heading" className="sr-only">
          All {hub.label}
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {tools.map((tool) => (
            <li key={tool.id}>
              <a
                href={tool.route}
                className="group flex h-full items-start gap-3 rounded-xl border border-border bg-card p-4 hover:border-primary/50 transition-colors"
              >
                <span className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary">
                  <ToolIcon toolId={tool.id} className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-foreground group-hover:text-primary">{tool.label}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{tool.description}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {popular.length > 0 && (
        <section className="mt-10" aria-labelledby="hub-popular-heading">
          <h2 id="hub-popular-heading" className="mb-3 text-base font-semibold text-foreground">
            Popular shortcuts
          </h2>
          <ul className="flex flex-wrap gap-2">
            {popular.map((p) => (
              <li key={p.route}>
                <a href={p.route} className="inline-block rounded-full border border-border px-3 py-1.5 text-xs text-foreground hover:border-primary hover:text-primary transition-colors">
                  {p.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12 pt-8 border-t border-border" aria-labelledby="hub-faq-heading">
        <h2 id="hub-faq-heading" className="mb-4 text-base font-semibold text-foreground">
          Frequently asked questions
        </h2>
        <div className="rounded-xl border border-border bg-card divide-y divide-border">
          {hub.faqs.map((faq) => (
            <details key={faq.question} className="group">
              <summary className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer list-none text-sm font-medium text-foreground hover:text-primary transition-colors [&::-webkit-details-marker]:hidden">
                <h3 className="text-sm font-medium">{faq.question}</h3>
                <ChevronDown className="w-4 h-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-4 pb-4 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <nav className="mt-12 pt-8 border-t border-border" aria-label="Other tool categories">
        <h2 className="mb-3 text-base font-semibold text-foreground">More free tools</h2>
        <ul className="flex flex-wrap gap-2">
          {others.map((h) => (
            <li key={h.id}>
              <a href={h.route} className="inline-block rounded-full border border-border px-3 py-1.5 text-xs text-foreground hover:border-primary hover:text-primary transition-colors">
                {h.label}
              </a>
            </li>
          ))}
          <li>
            <a href="/" className="inline-block rounded-full border border-dashed border-border px-3 py-1.5 text-xs text-foreground hover:border-primary hover:text-primary transition-colors">
              All tools →
            </a>
          </li>
        </ul>
      </nav>
    </main>
  );
}
