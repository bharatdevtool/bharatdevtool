import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { TOOLS, TOOL_CATEGORIES } from '@/config/tools';
import { SITE } from '@/config/site';
import { CATEGORY_HUB, getHub } from '@/config/hubs';

export default function Footer() {
  const year = new Date().getFullYear();

  // Every registered tool, grouped by category — same set as public/components/footer.js
  const categories = TOOL_CATEGORIES.map((category) => ({
    title: category,
    href: getHub(CATEGORY_HUB[category])!.route,
    tools: TOOLS.filter((t) => t.category === category),
  })).filter((cat) => cat.tools.length > 0);

  return (
    <footer className="border-t border-border bg-card/40 mt-auto">
      {/* Main Footer Links */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-8">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <a href="/" className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
              <span className="p-1 rounded bg-primary/10 text-primary font-mono text-xs">BDT</span>
              {SITE.name}
            </a>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {TOOLS.length} free, privacy-first, client-side utilities engineered for modern developers.
            </p>
            <div className="pt-2 flex items-center gap-2 text-[11px] text-emerald-500 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>100% Client-Side Processing</span>
            </div>
            <div className="text-[11px] text-muted-foreground font-mono">
              Press <kbd className="px-1 py-0.5 rounded bg-muted border border-border text-[10px]">⌘K</kbd> to search
            </div>
          </div>

          {/* Tool category columns */}
          {categories.map((cat) => (
            <div key={cat.title} className="space-y-2.5 min-w-0">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono">
                <a href={cat.href} className="hover:text-foreground transition-colors">
                  {cat.title}
                </a>
              </h3>
              <ul className="space-y-1.5 text-xs">
                {cat.tools.map((tool) => {
                  return (
                    <li key={tool.id}>
                      <Link
                        href={tool.route}
                        className="text-muted-foreground hover:text-foreground transition-colors inline-flex max-w-full items-center gap-1 group"
                      >
                        <span className="break-words">{tool.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Bottom Bar */}
      <div className="border-t border-border/60 bg-muted/20">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 py-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <span>© {year} {SITE.name}. Free & open for every developer.</span>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/about.html" className="hover:text-foreground transition-colors">
              About
            </Link>
            <Link href="/privacy.html" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link href="/feedback.html" className="hover:text-foreground transition-colors">
              Feedback
            </Link>
            <a
              href={SITE.feedbackFormUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
            >
              Suggest Tool <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
