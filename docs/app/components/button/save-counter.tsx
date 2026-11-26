"use client";

import * as React from "react";

/**
 * Test hook around the "Primary loading" example (not part of the example's code).
 * scripts/tests/button.test.mjs (CLICKS) reads data-saves: how many times the Button inside started
 * loading, which the example does on every onClick. Counting here keeps test code out of the
 * example's source, which the page prints as its Code tab.
 */
export function SaveCounter({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let saves = 0;
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        if (r.oldValue !== "true" && (r.target as Element).getAttribute("aria-busy") === "true") {
          saves += 1;
          el.dataset.saves = String(saves);
        }
      }
    });
    observer.observe(el, { subtree: true, attributes: true, attributeFilter: ["aria-busy"], attributeOldValue: true });
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} data-saves="0">
      {children}
    </div>
  );
}
