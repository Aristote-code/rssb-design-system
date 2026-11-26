"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Horizontal scroll box for focusable demos (VariantMatrix). It keeps room for the focus ring
 * (ring width + offset, .scroll-ring-room in globals.css) on every side, and when focus lands on a
 * control that is partly scrolled out of view it scrolls the control AND its ring fully into view,
 * so a ring is never cut at the box edge (checked at 375 in site.test.mjs).
 */
export function ScrollRoom({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      data-scroll-room=""
      className={cn("scroll-ring-room max-w-full overflow-x-auto", className)}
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
