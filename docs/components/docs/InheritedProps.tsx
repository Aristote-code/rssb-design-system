"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "@/registry/ui/icon";
import { PropsTable, type PropRow } from "./PropsTable";

/**
 * Inherited props disclosure (gap-fill P9), under a sub-component's own props table.
 * - Trigger: full-width button in AlignUI's sidebar group header style
 *   (docs-patterns.md §2): 14/20/500 strong text, 20px chevron turning −180° (150ms linear).
 * - Body: a second props table (P1 chrome), expanding with AlignUI's accordion
 *   motion (height, 600ms ease-out-expo, §9). Closed body is inert.
 * - Note: one body paragraph after it (mt 16).
 */
export function InheritedProps({
  from,
  rows,
  note,
}: {
  /** What the props come from, shown as code, e.g. "<button>". */
  from: string;
  rows: PropRow[];
  note?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="mt-24">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex h-20 w-full items-center justify-between rounded-2xs text-left text-sm font-medium tracking-label text-text-strong"
      >
        <span>
          Inherited from <code className="font-mono">{from}</code> ({rows.length})
        </span>
        <Icon
            name="chevron-down"
            size={20}
          className={cn("shrink-0 text-icon-strong transition-transform duration-fast ease-linear", open && "-rotate-180")}
        />
      </button>
      <div id={id} className="accordion-body" data-state={open ? "open" : "closed"} inert={!open}>
        <div>
          <PropsTable rows={rows} caption={`Props inherited from ${from}`} />
        </div>
      </div>
      {note && <p className="prose-p">{note}</p>}
    </div>
  );
}
