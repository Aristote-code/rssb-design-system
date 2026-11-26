"use client";

import * as React from "react";

/**
 * Test helper for the fixtures page: records each item chosen in any menu (Radix dispatches a
 * bubbling "menu.itemSelect" event on the item) as data-chosen on this element, newest last, so a
 * test can tell which item Enter, Space or a click chose. Renders an empty status region.
 */
export function FixtureEvents() {
  const ref = React.useRef<HTMLParagraphElement>(null);
  React.useEffect(() => {
    const onSelect = (event: Event) => {
      const el = ref.current;
      const item = event.target as HTMLElement;
      if (!el) return;
      const label = item.textContent?.trim() ?? "";
      el.dataset.chosen = [el.dataset.chosen, label].filter(Boolean).join("|");
    };
    document.addEventListener("menu.itemSelect", onSelect);
    return () => document.removeEventListener("menu.itemSelect", onSelect);
  }, []);
  return <p ref={ref} data-testid="chosen" data-chosen="" className="sr-only" />;
}
