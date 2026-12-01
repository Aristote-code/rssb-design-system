"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { CodeIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { Icon } from "@/registry/ui/icon";
import { CodeBlock } from "./CodeBlock";
import { CopyButton } from "./CopyButton";

type Tab = "preview" | "code";
const TABS: { id: Tab; label: string; icon: ReactNode }[] = [
  { id: "preview", label: "Preview", icon: <Icon name="eye" size={16} /> },
  // No code icon in the RSSB set: chrome glyph (components/icons.tsx).
  { id: "code", label: "Code", icon: <CodeIcon size={16} /> },
];

/**
 * Preview / Code block (AlignUI .component-preview): the two tabs switch ONE panel in place.
 * Preview shows the live demo; Code puts the code where the demo was, in the same frame, at least
 * as tall as the demo was (so nothing below moves), scrolling inside it. Copy works in both views.
 *
 * Tabs follow the APG tabs pattern with automatic activation: Left / Right / Home / End move and
 * select, one tab stop, aria-selected, aria-controls, role=tabpanel. Every block starts on Preview;
 * nothing is remembered across blocks or pages.
 *
 * `fullPage` (a pattern's screen): the preview is a real page in a frame, drawn edge to edge with no
 * padding (the frame's rounded edge is the window's edge), and a plain "Open full page" link beside
 * the tabs opens the page in a new tab.
 *
 * Awaiting component: the tab chips are chrome on RSSB preset classes until RSSB has Tabs or a
 * segmented control; swap them then.
 */
export function ComponentPreview({ code, label, fullPage, children }: { code: string; label: string; fullPage?: string; children: ReactNode }) {
  const [tab, setTab] = useState<Tab>("preview");
  const [frameHeight, setFrameHeight] = useState<number | null>(null);
  const base = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const previewRef = useRef<HTMLDivElement>(null);

  function select(next: Tab) {
    if (next === tab) return;
    // Keep the frame at the demo's height when the code takes its place.
    if (next === "code" && previewRef.current) setFrameHeight(previewRef.current.offsetHeight);
    setTab(next);
  }

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % TABS.length;
    if (e.key === "ArrowLeft") next = (i - 1 + TABS.length) % TABS.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    select(TABS[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div className="mt-16" data-preview-block="">
      <div className="flex items-center justify-between gap-8 pb-12">
        <div role="tablist" aria-label={`${label} example`} className="flex gap-8">
          {TABS.map((t, i) => {
            const selected = tab === t.id;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${base}-tab-${t.id}`}
                aria-selected={selected}
                aria-controls={`${base}-panel-${t.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(t.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={cn(
                  "inline-flex h-control-sm-height items-center gap-4 rounded-md border px-12 text-caption-bold transition-[background-color,color,border-color] duration-fast ease-standard motion-reduce:transition-none",
                  selected ? "border-default bg-surface text-primary shadow-subtle" : "border-transparent text-muted hover:text-primary",
                )}
              >
                {t.icon}
                {t.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-16">
          {fullPage ? (
            <a href={fullPage} target="_blank" rel="noopener" data-full-page="" className="prose-a text-sm">
              Open full page<span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
          <CopyButton text={code} label={`Copy ${label} code`} />
        </div>
      </div>

      {/* One frame; the selected tab decides what fills it. */}
      <div data-preview-frame="" className="overflow-hidden rounded-3xl border border-default bg-surface">
        <div
          ref={previewRef}
          role="tabpanel"
          id={`${base}-panel-preview`}
          aria-labelledby={`${base}-tab-preview`}
          hidden={tab !== "preview"}
          // Content centred both ways (AlignUI and Untitled). 40 around it; 16 at the sides below md, as Untitled
          // (px-4), so a phone-wide example such as a code input fits the frame at 390 (docs/_review/t15).
          className={tab === "preview" ? (fullPage ? "block" : "docs-preview-min flex flex-wrap items-center justify-center gap-16 px-16 py-40 md:px-40") : "hidden"}
        >
          {children}
        </div>
        <div
          role="tabpanel"
          id={`${base}-panel-code`}
          aria-labelledby={`${base}-tab-code`}
          hidden={tab !== "code"}
          className={tab === "code" ? "docs-preview-min flex flex-col bg-subtle p-8" : "hidden"}
          style={tab === "code" && frameHeight ? { minHeight: frameHeight } : undefined}
        >
          {tab === "code" && (
            <CodeBlock
              code={code}
              label={`${label} code`}
              className="flex-1"
              // Taller demos give the code their room before it scrolls (600 at least, as before).
              style={frameHeight ? { maxHeight: `max(var(--size-code-max), ${frameHeight}px - var(--space-16))` } : undefined}
            />
          )}
        </div>
      </div>
    </div>
  );
}
