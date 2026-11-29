"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A layout picture: the real components drawn at 1280 by 800 (a desktop window) and scaled to the
 * width of the preview. It is a picture, not a working screen: inert and hidden from screen readers,
 * named by `label` (role img), so its landmarks and controls never mix with the docs page's.
 */
export function Thumb({ label, children }: { label: string; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0.5);
  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const fit = () => el.clientWidth && setZoom(el.clientWidth / 1280);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} role="img" aria-label={label} className="w-full overflow-hidden rounded-lg border border-solid border-default bg-page">
      <div inert aria-hidden="true" className="h-[calc(var(--rssb-space-64)_*_12.5)] w-[calc(var(--rssb-space-64)_*_20)]" style={{ zoom }}>
        {children}
      </div>
    </div>
  );
}
