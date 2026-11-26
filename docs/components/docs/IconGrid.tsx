"use client";

import { useId, useMemo, useState } from "react";
import { Button } from "@/registry/ui/button";
import { Icon, type IconName } from "@/registry/ui/icon";
import { copyText } from "./CopyButton";

export type IconEntry = { name: IconName; category: string; keywords: string[]; figma?: string };

const usage = (name: string) => `<Icon name="${name}" />`;

/**
 * Searchable grid of the RSSB icons (docs chrome). Each card draws the icon with the RSSB
 * Icon component and offers its usage snippet to copy. It never shows or copies SVG source:
 * the icons are integrated into the component, not distributed as files (ICONS-LICENSE.md).
 * The markdown twin prints the names only (lib/md/render.ts).
 */
export function IconGrid({ icons, categories }: { icons: IconEntry[]; categories: Record<string, string> }) {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<{ name: string; ok: boolean } | null>(null);
  const inputId = useId();
  const q = query.trim().toLowerCase();

  const groups = useMemo(() => {
    const match = (i: IconEntry) =>
      !q ||
      i.name.includes(q) ||
      categories[i.category].toLowerCase().includes(q) ||
      i.keywords.some((k) => k.toLowerCase().includes(q)) ||
      (i.figma ?? "").toLowerCase().includes(q);
    return Object.entries(categories)
      .map(([id, title]) => ({ id, title, icons: icons.filter((i) => i.category === id && match(i)) }))
      .filter((g) => g.icons.length);
  }, [icons, categories, q]);
  const count = groups.reduce((n, g) => n + g.icons.length, 0);

  async function copy(name: string) {
    const ok = await copyText(usage(name));
    setCopied({ name, ok });
    window.setTimeout(() => setCopied((c) => (c?.name === name ? null : c)), 2000);
  }

  return (
    <div className="mt-24">
      <label htmlFor={inputId} className="mb-8 block text-sm font-medium text-text-strong">
        Search icons
      </label>
      <div className="flex h-40 max-w-popover items-center gap-8 rounded-docs-sm px-12 ring-1 ring-inset ring-border-strong">
        <Icon name="search-normal" size={20} className="text-icon-strong" />
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Name or use, e.g. payment"
          autoComplete="off"
          spellCheck={false}
          className="h-full w-full min-w-0 rounded-2xs bg-transparent text-md text-text-strong placeholder:text-text-muted"
        />
      </div>
      <p role="status" className="mt-8 text-sm text-text-muted">
        {copied
          ? copied.ok
            ? `Copied ${usage(copied.name)}`
            : "Copy failed"
          : q
            ? `${count} of ${icons.length} icons match`
            : `${icons.length} icons`}
      </p>

      {count === 0 && (
        <p className="prose-p mt-16">
          No icon matches &ldquo;{query}&rdquo;. Try another word, or report the missing icon as a design system gap
          (see AGENTS.md); never draw your own.
        </p>
      )}

      {groups.map((g) => (
        <section key={g.id} aria-labelledby={`icons-${g.id}`} className="mt-32">
          <h3 id={`icons-${g.id}`} className="text-md font-semibold tracking-body text-text-strong">
            {g.title} <span className="font-regular text-text-muted">({g.icons.length})</span>
          </h3>
          <ul className="mt-12 grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-8" aria-label={`${g.title} icons`}>
            {g.icons.map((i) => {
              const done = copied?.name === i.name && copied.ok;
              return (
                <li key={i.name} className="relative flex flex-col items-center gap-8 rounded-docs-sm px-8 pb-8 pt-16 ring-1 ring-inset ring-border">
                  <span className="flex h-40 items-center text-text-strong">
                    <Icon name={i.name} size={24} />
                  </span>
                  <code className="max-w-full truncate font-mono text-xs text-text-strong" title={i.name}>
                    {i.name}
                  </code>
                  <Button variant="ghost" size="sm" leadingIcon={done ? "tick-circle" : "copy"} onClick={() => copy(i.name)} aria-label={`Copy usage: ${usage(i.name)}`}>
                    {done ? "Copied" : "Copy usage"}
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
