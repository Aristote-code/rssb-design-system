"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { ReturnIcon } from "@/components/icons";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { useNav } from "./NavContext";
import { cn } from "@/lib/cn";
import { ModalDialog } from "./ModalDialog";

const SearchContext = createContext<{ open: () => void }>({ open: () => {} });
export const useSearch = () => useContext(SearchContext);

function isTypingTarget(el: EventTarget | null) {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
}

/** Owns the search dialog and the global shortcuts: Cmd/Ctrl+K and "/". */
export function SearchProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !isTypingTarget(e.target)) {
        e.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo(() => ({ open }), [open]);
  return (
    <SearchContext.Provider value={value}>
      {children}
      <SearchDialog open={isOpen} onClose={() => setOpen(false)} />
    </SearchContext.Provider>
  );
}

function Keycap({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <kbd
      aria-label={label}
      className="inline-flex h-20 min-w-20 items-center justify-center rounded-2xs bg-bg-muted px-4 font-sans text-xs font-medium text-text ring-1 ring-inset ring-border"
    >
      {children}
    </kbd>
  );
}

/**
 * Desktop trigger styled as an input (reference: 456 x 36, radius 9).
 * Awaiting component: swap for the RSSB Search field when it lands; colours already on preset classes.
 */
export function SearchTrigger() {
  const { open } = useSearch();
  return (
    <button
      type="button"
      onClick={open}
      aria-keyshortcuts="/ Meta+K Control+K"
      aria-label="Quick search documentation"
      className="flex h-36 w-search-trigger max-w-full items-center gap-8 rounded-md border border-soft bg-surface shadow-control pl-10 pr-8 text-left transition-colors duration-fast ease-standard hover:bg-subtle"
    >
      <Icon name="search-normal" size={20} className="text-icon-strong" />
      <span className="flex-1 truncate text-caption-regular text-muted">Quick search…</span>
      <Keycap>/</Keycap>
    </button>
  );
}

/** Mobile trigger: RSSB ghost icon-only Button, md (touch). */
export function SearchIconButton() {
  const { open } = useSearch();
  return (
    <Button variant="ghost" iconOnly onClick={open} aria-label="Search documentation" aria-keyshortcuts="/ Meta+K Control+K">
      <Icon name="search-normal" />
    </Button>
  );
}

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const titleId = useId();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const NAV = useNav();

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
    }
  }, [open]);

  const q = query.trim().toLowerCase();
  const groups = useMemo(
    () =>
      NAV.map((g) => ({
        title: g.title,
        items: g.items.filter(
          (i) => !q || i.title.toLowerCase().includes(q) || i.keywords?.some((k) => k.includes(q)) || g.title.toLowerCase().includes(q),
        ),
      })).filter((g) => g.items.length > 0),
    [q, NAV],
  );
  const flat = groups.flatMap((g) => g.items);
  const activeIndex = Math.min(active, Math.max(flat.length - 1, 0));
  const optionId = (i: number) => `${listId}-opt-${i}`;

  useEffect(() => {
    document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: "nearest" });
  });

  function go(href: string) {
    onClose();
    router.push(href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((activeIndex + 1) % Math.max(flat.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((activeIndex - 1 + flat.length) % Math.max(flat.length, 1));
    } else if (e.key === "Enter" && flat[activeIndex]) {
      e.preventDefault();
      go(flat[activeIndex].href);
    }
  }

  let n = -1;
  return (
    <ModalDialog open={open} onClose={onClose} labelledBy={titleId} initialFocus={inputRef}>
      <div
        className={cn(
          "anim-panel flex h-full w-full flex-col overflow-hidden bg-surface-overlay",
          "md:mx-auto md:mt-[var(--size-search-offset)] md:h-auto md:max-h-search-max-h md:w-search-dialog md:max-w-[calc(100%-var(--space-32))] md:rounded-3xl md:shadow-overlay",
        )}
      >
        <h2 id={titleId} className="sr-only">
          Search documentation
        </h2>
        <div className="flex h-64 shrink-0 items-center gap-4 border-b border-border px-20">
          <Icon name="search-normal" size={20} className="text-icon-strong" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={flat.length ? optionId(activeIndex) : undefined}
            aria-label="Search pages"
            placeholder="Search pages…"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            className="h-40 min-w-0 flex-1 rounded-docs-sm bg-transparent px-8 text-md text-text-strong outline-none placeholder:text-text-muted focus-visible:outline-none"
          />
          <Button variant="ghost" size="sm" iconOnly onClick={onClose} aria-label="Close search">
            <Icon name="close" />
          </Button>
        </div>

        <div id={listId} role="listbox" aria-label="Pages" className="min-h-0 flex-1 overflow-y-auto py-8">
          {groups.length === 0 && (
            <p role="status" className="px-24 py-32 text-center text-sm text-text-muted">
              No pages match “{query}”.
            </p>
          )}
          {groups.map((g, gi) => (
            <div key={g.title} role="group" aria-labelledby={`${listId}-g-${gi}`} className={cn("px-12 pb-8", gi > 0 && "border-t border-border pt-8")}>
              <div id={`${listId}-g-${gi}`} className="px-12 py-6 text-sm font-medium text-text-muted">
                {g.title}
              </div>
              {g.items.map((item) => {
                n += 1;
                const i = n;
                const selected = i === activeIndex;
                return (
                  <div
                    key={item.href}
                    id={optionId(i)}
                    role="option"
                    aria-selected={selected}
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(item.href)}
                    className={cn(
                      "group/opt flex h-44 cursor-pointer items-center gap-12 rounded-docs-lg px-12 text-md font-medium text-text-strong transition-colors duration-base ease-out",
                      selected && "bg-bg-muted",
                    )}
                  >
                    <ReturnIcon className={cn("shrink-0 -scale-x-100", selected ? "text-accent-text" : "text-icon")} />
                    <span className="flex-1 truncate">{item.title}</span>
                    {selected && <Icon name="chevron-right" size={20} className="text-icon-strong" />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="hidden h-52 shrink-0 items-center justify-between border-t border-border px-20 text-sm text-text-muted md:flex">
          <div className="flex items-center gap-8">
            <Keycap label="Up arrow">
              <Icon name="arrow-up" size={16} />
            </Keycap>
            <Keycap label="Down arrow">
              <Icon name="arrow-down" size={16} />
            </Keycap>
            <span className="mr-8">Navigate</span>
            <Keycap label="Enter">
              <ReturnIcon size={14} />
            </Keycap>
            <span>Select</span>
          </div>
          <div className="flex items-center gap-8">
            <span>Close</span>
            <Keycap>Esc</Keycap>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {flat.length} {flat.length === 1 ? "result" : "results"}
        </p>
      </div>
    </ModalDialog>
  );
}

