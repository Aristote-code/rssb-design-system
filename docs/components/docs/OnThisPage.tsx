"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "@/registry/ui/icon";

export type TocItem = { id: string; title: string; level: 2 | 3 };

/** Px from the viewport top a heading must pass to become active. */
const ACTIVATION_OFFSET = 120;

/**
 * Scroll-spy: the last heading whose top has passed the activation line.
 * Nothing is active at the top of the page; the last item is active at the bottom.
 */
function useActiveHeading(items: TocItem[]) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom && window.scrollY > 0) {
        setActive(items[items.length - 1]?.id ?? null);
        return;
      }
      let current: string | null = null;
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= ACTIVATION_OFFSET) current = item.id;
      }
      setActive(current);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [items]);
  return active;
}

function linkClass(item: TocItem, isActive: boolean) {
  return cn(
    "block rounded-2xs text-sm font-semibold tracking-label transition-colors duration-fast ease-linear",
    isActive ? "text-accent-text" : item.level === 2 ? "text-text-strong hover:text-text-strong" : "text-text-muted hover:text-text-strong",
  );
}

/**
 * Desktop rail (>= 1280): pinned to the right edge of the viewport (.docs-rail in globals.css:
 * 288 wide incl. its 1px left border, which runs the page height). The list is sticky at the top
 * and scrolls on its own; the active row has a 1x20 accent bar on the border and is kept in view.
 */
export function Rail({ items }: { items: TocItem[] }) {
  const active = useActiveHeading(items);
  const listRef = useRef<HTMLUListElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [barTop, setBarTop] = useState<number | null>(null);
  const labelId = useId();

  useEffect(() => {
    if (!active || !listRef.current) return setBarTop(null);
    const row = listRef.current.querySelector<HTMLElement>(`[data-toc="${active}"]`);
    setBarTop(row ? row.offsetTop : null);
    // Keep the active row inside the rail's own scroll box (never scrolls the page).
    const box = scrollRef.current;
    if (row && box && box.scrollHeight > box.clientHeight) {
      const r = row.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      if (r.top < b.top + 40) box.scrollTop += r.top - b.top - 40;
      else if (r.bottom > b.bottom - 40) box.scrollTop += r.bottom - b.bottom + 40;
    }
  }, [active]);

  return (
    <aside aria-labelledby={labelId} className="docs-rail">
      <div ref={scrollRef} className="docs-rail-inner scrollbar-none">
        <p id={labelId} className="flex items-center gap-6 text-xs font-semibold text-text-strong">
          <Icon name="menu" size={16} />
          On this page
        </p>
        <ul ref={listRef} className="relative mt-16 flex flex-col gap-8">
          {barTop !== null && (
            <span
              aria-hidden="true"
              className="absolute h-20 w-1 bg-accent"
              style={{ top: barTop, left: "calc(-1 * (var(--space-24) + var(--border-width)))" }}
            />
          )}
          {items.map((item) => (
            <li key={item.id} data-toc={item.id}>
              <a href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined} className={linkClass(item, active === item.id)}>
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

/** Below 1280: collapsible "On this page" at the top of the content (not in the reference). */
export function MobileToc({ items, always = false }: { items: TocItem[]; always?: boolean }) {
  const [open, setOpen] = useState(false);
  const active = useActiveHeading(items);
  const bodyId = useId();
  return (
    <div className={cn("mb-32 rounded-docs-lg bg-bg-subtle ring-1 ring-inset ring-border", !always && "xl:hidden")}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((o) => !o)}
        className="flex h-44 w-full items-center gap-8 rounded-docs-lg px-16 text-left text-sm font-medium tracking-label text-text-strong"
      >
        <Icon name="menu" size={16} className="text-icon-strong" />
        <span className="flex-1">On this page</span>
        <Icon name="chevron-down" size={20} className={cn("text-icon-strong transition-transform duration-fast ease-linear", open && "-rotate-180")} />
      </button>
      <div id={bodyId} className="accordion-body" data-state={open ? "open" : "closed"} inert={!open}>
        <div>
          <ul className={cn("flex flex-col gap-12 px-16 pb-16 pt-14", open && "border-t border-border")}>
            {items.map((item) => (
              <li key={item.id} className={item.level === 3 ? "pl-12" : undefined}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setOpen(false)}
                  aria-current={active === item.id ? "location" : undefined}
                  className={linkClass(item, active === item.id)}
                >
                  {item.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
