"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Horizontal scroll box for focusable demos (VariantMatrix). It keeps room for the focus ring
 * (ring width + offset, .scroll-ring-room in globals.css) on every side, and when focus lands on a
 * control that is partly scrolled out of view it scrolls the control AND its ring fully into view,
 * so a ring is never cut at the box edge (checked at 375 in site.test.mjs).
 *
 * A demo with nothing focusable in it (a matrix of icons) that overflows would be a scrolling
 * region the keyboard cannot reach: then the box itself takes a tab stop and a name.
 */
export function ScrollRoom({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [reachable, setReachable] = useState(true);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const measure = () => {
      const overflows = box.scrollWidth > box.clientWidth + 1;
      const focusable = box.querySelector('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
      setReachable(!overflows || Boolean(focusable));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      data-scroll-room=""
      {...(reachable ? {} : { tabIndex: 0, role: "group", "aria-label": "Scrolls sideways" })}
      className={cn("scroll-ring-room max-w-full overflow-x-auto", !reachable && "focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--rssb-border-focus)]", className)}
      onFocusCapture={(e) => {
        const box = e.currentTarget;
        const el = e.target as HTMLElement;
        if (el === box) return;
        const room = parseFloat(getComputedStyle(box).scrollPaddingLeft) || 0;
        const b = box.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        if (r.left - room < b.left) box.scrollLeft -= b.left - (r.left - room);
        else if (r.right + room > b.right) box.scrollLeft += r.right + room - b.right;
      }}
    >
      {children}
    </div>
  );
}
