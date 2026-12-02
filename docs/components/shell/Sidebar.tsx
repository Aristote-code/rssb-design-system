"use client";

import { useEffect, useRef } from "react";
import { Logo, VersionLabel } from "./Brand";
import { SidebarNav } from "./SidebarNav";

/**
 * Desktop sidebar (>= 1024): pinned to the left edge of the viewport (.docs-sidebar in
 * globals.css: fixed, top 0 to bottom 0, 280 wide incl. its 1px right border), full height.
 * The logo row is fixed at the top; the list under it scrolls on its own. It lives in the root layout, so it stays mounted across page changes and
 * keeps its scroll position. On first load only, the current page is scrolled into view if the
 * list hides it.
 */
export function Sidebar() {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    const current = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el || !current) return;
    const box = el.getBoundingClientRect();
    const row = current.getBoundingClientRect();
    if (row.top < box.top || row.bottom > box.bottom) el.scrollTop += row.top - box.top - box.height / 2 + row.height / 2;
  }, []);
  return (
    <aside className="docs-sidebar" aria-label="Site">
      <div className="flex h-full flex-col">
        {/* The logo stays put; the list scrolls under it and comes in through a soft blur
            (.docs-scroll-edges in globals.css), and leaves the same way at the foot. */}
        <div className="shrink-0 px-24 pt-24">
          <div className="flex h-36 items-center gap-10 px-1">
            <Logo />
            <VersionLabel />
          </div>
          <div aria-hidden="true" className="divider-dashed mt-24" />
        </div>
        <div className="docs-scroll-edges relative min-h-0 flex-1">
          <div ref={scroller} data-sidebar-scroll="" className="scrollbar-none h-full overflow-y-auto overscroll-contain px-24">
            <div className="py-24">
              <SidebarNav />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
