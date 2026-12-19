"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useId, useState, useSyncExternalStore, type ReactNode } from "react";
import { StatusBadge } from "@/components/docs/StatusBadge";
import { NavIcon } from "@/components/icons";
import type { NavCategory, NavItem } from "@/lib/nav";
import { Icon } from "@/registry/ui/icon";
import { useNav } from "./NavContext";
import { cn } from "@/lib/cn";
import { NAV_INIT_STYLE_ID, NAV_STORAGE_KEY } from "./init-scripts";

/* ---------------------------------------------------------------------------
   Open / closed state of every collapsible in the sidebar, per person.
   One store shared by the desktop sidebar and the mobile drawer, kept in
   localStorage (wrapped in try/catch: storage can be blocked). Every section and
   category is open until the person closes it (AlignUI: all open by default);
   the section and category holding the current page open again on arrival.
   The server renders everything open; navInitScript (init-scripts.ts) collapses
   the stored closed groups before paint, until the stored map is rendered.
   --------------------------------------------------------------------------- */
type OpenMap = Record<string, boolean>;
const EMPTY: OpenMap = {};
let openMap: OpenMap | null = null;
const listeners = new Set<() => void>();

function read(): OpenMap {
  if (openMap) return openMap;
  try {
    const raw = window.localStorage.getItem(NAV_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    openMap = parsed && typeof parsed === "object" ? (parsed as OpenMap) : {};
  } catch {
    openMap = {};
  }
  return openMap;
}
function write(next: OpenMap) {
  openMap = next;
  try {
    window.localStorage.setItem(NAV_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: the choice lasts for this page view */
  }
  listeners.forEach((l) => l());
}
function setOpen(id: string, open: boolean) {
  const cur = read();
  if (cur[id] === open) return;
  write({ ...cur, [id]: open });
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}
/** The stored map after hydration; EMPTY (everything open) on the server and while hydrating. */
function useOpenMap() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}


/** Groups, categories, items and dashed dividers. Shared by the desktop sidebar and the mobile drawer. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const NAV = useNav();
  const open = useOpenMap();
  // Applying the stored state right after hydration must not animate: the accordions
  // run without a transition until the first frame after mount.
  const [instant, setInstant] = useState(true);
  useEffect(() => {
    const f = requestAnimationFrame(() => requestAnimationFrame(() => setInstant(false)));
    return () => cancelAnimationFrame(f);
  }, []);

  // Arriving on a page opens its section and category.
  useEffect(() => {
    for (const g of NAV) {
      if (!g.items.some((i) => i.href === pathname)) continue;
      setOpen(g.id, true);
      const c = g.categories?.find((cat) => cat.items.some((i) => i.href === pathname));
      if (c) setOpen(`${g.id}/${c.id}`, true);
    }
  }, [pathname, NAV]);

  // The stored map is rendered now (open is no longer the server snapshot): the pre-paint style
  // (navInitScript, init-scripts.ts) has done its job and would otherwise pin groups shut.
  useEffect(() => {
    if (open !== EMPTY) document.getElementById(NAV_INIT_STYLE_ID)?.remove();
  }, [open]);

  const isOpen = (id: string) => open[id] !== false;

  return (
    <nav aria-label="Documentation" className="flex flex-col gap-24" data-instant={instant ? "" : undefined}>
      {NAV.map((group, i) => (
        <Fragment key={group.id}>
          {i > 0 && <div aria-hidden="true" className="divider-dashed -mt-1" />}
          <Collapsible
            id={group.id}
            open={isOpen(group.id)}
            header={<span className="text-sm font-medium tracking-label text-text-strong">{group.title}</span>}
            chevron={20}
          >
            {group.categories ? (
              <div className="flex flex-col gap-24 pt-24" data-nav-categories="">
                {group.categories.map((c) => (
                  <Category key={c.id} groupId={group.id} category={c} open={isOpen(`${group.id}/${c.id}`)} pathname={pathname} onNavigate={onNavigate} />
                ))}
              </div>
            ) : (
              <ul className="flex flex-col gap-14 pt-14">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <IconItem item={item} active={pathname === item.href} onNavigate={onNavigate} />
                  </li>
                ))}
              </ul>
            )}
          </Collapsible>
        </Fragment>
      ))}
    </nav>
  );
}

/** A disclosure: a full-width header button and an animated body (grid rows 0fr / 1fr). */
function Collapsible({
  id,
  open,
  header,
  chevron,
  children,
}: {
  id: string;
  open: boolean;
  header: ReactNode;
  chevron: 16 | 20;
  children: ReactNode;
}) {
  const bodyId = useId();
  return (
    <div data-nav-group={id}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen(id, !open)}
        className="flex h-20 w-full items-center justify-between gap-8 rounded-2xs text-left"
      >
        {header}
        <Icon
          name="chevron-down"
          size={chevron}
          className={cn("text-icon transition-transform duration-fast ease-linear motion-reduce:transition-none", !open && "-rotate-180")}
        />
      </button>
      <div id={bodyId} className="accordion-body" data-state={open ? "open" : "closed"} inert={!open}>
        <div>{children}</div>
      </div>
    </div>
  );
}

/**
 * One component category (AlignUI "All Components" body): a 14/20/500 heading, then the items on
 * a 1px vertical guide line, 20 in from it, 16 apart (36 pitch). The current page is the accent
 * colour with a 1 x 20 accent segment on the guide line.
 */
function Category({
  groupId,
  category,
  open,
  pathname,
  onNavigate,
}: {
  groupId: string;
  category: NavCategory;
  open: boolean;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <Collapsible
      id={`${groupId}/${category.id}`}
      open={open}
      header={<span className="text-sm font-medium tracking-label text-text-strong">{category.title}</span>}
      chevron={16}
    >
      <ul className="mt-14 flex flex-col gap-14 border-l border-border pl-20">
        {category.items.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href} className="relative">
              {active && <span aria-hidden="true" className="absolute -left-[calc(var(--space-20)+var(--border-width))] top-0 h-20 w-1 bg-accent" />}
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
                className={cn(
                  "flex h-20 items-center gap-8 rounded-2xs text-sm font-semibold tracking-label transition-colors duration-fast ease-linear",
                  active ? "text-accent-text" : "text-text hover:text-text-strong",
                )}
              >
                {item.title}
                {item.status && <StatusBadge status={item.status} />}
              </Link>
            </li>
          );
        })}
      </ul>
    </Collapsible>
  );
}

/** Getting started / Foundations row: a 20px mark, then the label (AlignUI icon rows). */
function IconItem({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate?: () => void }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={cn(
        "group/item flex h-20 items-center gap-10 rounded-2xs text-sm font-semibold tracking-label transition-colors duration-fast ease-linear",
        active ? "text-text-strong" : "text-text hover:text-text-strong",
      )}
    >
      {item.icon && (
        <NavIcon
          name={item.icon}
          className={cn("shrink-0 transition-colors duration-fast ease-linear", active ? "text-accent-text" : "text-icon")}
        />
      )}
      {item.title}
    </Link>
  );
}

