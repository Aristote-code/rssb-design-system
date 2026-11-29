"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Docs only. Draws a desktop screen (an AppShell preview) at a real window width, 1280, and scales
 * it down to the preview's width with CSS zoom, so the Side navigation, Top bar and page keep their
 * desktop layout instead of being squeezed into the docs column. Unlike the Page layouts Thumb it
 * stays a working screen: controls can be clicked and tabbed to.
 */
export function DesktopFrame({ children, width = 1280 }: { children: ReactNode; width?: number }) {
  const outer = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0.55);
  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const fit = () => el.clientWidth && setZoom(Math.min(1, el.clientWidth / width));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={outer} className="w-full">
      <div style={{ width, zoom }}>{children}</div>
    </div>
  );
}
