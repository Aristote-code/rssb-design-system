/**
 * RSSB Flag: a small country flag by its ISO 3166 code, beside the country's name or calling code
 * (the Phone input's country button and list, a country field). Never alone: the country is always
 * written beside it or in the control's name, so the flag is decorative (aria-hidden) by default.
 *
 * Anatomy: a round flag, 16 or 20 (icon-16, icon-20), with a hairline ring inside its edge
 * (border-flag-ring) so a pale flag (Japan, a white band) does not vanish into a white surface. A
 * country without a drawing in flag-data.ts shows its two letters in the same round space (bg-muted,
 * text-secondary, label-sm), never an empty hole.
 *
 * The drawings: circle-flags (MIT, HatScripts; FLAGS-LICENSE.md), compiled for only the countries in
 * docs/scripts/flag-list.json by npm run flags into flag-data.ts. No emoji flags: Windows shows them
 * as two letters.
 *
 * Needs: flag-data.ts beside this file, the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { FLAG_NODES, FLAG_VIEWBOX, type FlagCode, type FlagNode } from "./flag-data";

export type FlagSize = 16 | 20;
export type { FlagCode };

/**
 * Colour classes per part, read by npm run check:contrast and npm run specs.
 *   ring      the hairline inside the flag's edge
 *   fallback  the two letters of a country with no drawing, on their round fill
 */
const colours = {
  ring: { border: "border-flag-ring" },
  fallback: { bg: "bg-muted", fg: "text-secondary" },
};

const sizes: Record<FlagSize, string> = {
  16: "size-icon-16",
  20: "size-icon-20",
};

export type FlagProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** ISO 3166 alpha-2 code, upper case: "RW". A code with no drawing shows its two letters. */
  code: string;
  /** 16 beside caption text, 20 (default) beside body text and in the Phone input. */
  size?: 16 | 20;
  /** The country's name, only when nothing beside the flag names the country (rare: a flag is decorative by default). */
  label?: string;
};

function draw(node: FlagNode, key: React.Key): React.ReactNode {
  const [tag, attrs, children] = node;
  return React.createElement(tag, { key, ...attrs }, ...(children ?? []).map((c, i) => draw(c, i)));
}

/** A round country flag, 16 or 20, decorative unless given a label. */
export const Flag = React.forwardRef<HTMLSpanElement, FlagProps>(function Flag({ code, size = 20, label, className, ...props }, ref) {
  const upper = code.toUpperCase();
  const nodes = (FLAG_NODES as Record<string, FlagNode[] | undefined>)[upper];
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };
  return (
    <span
      ref={ref}
      {...props}
      {...a11y}
      data-rssb="flag"
      data-code={upper}
      data-fallback={nodes ? undefined : ""}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full align-middle",
        sizes[size],
        !nodes && cn(colours.fallback.bg, colours.fallback.fg, "text-label-sm"),
        className,
      )}
    >
      {nodes ? (
        <svg viewBox={FLAG_VIEWBOX} className="block size-full" focusable="false" aria-hidden="true">
          {nodes.map((n, i) => draw(n, i))}
        </svg>
      ) : (
        <span aria-hidden="true">
          {upper.slice(0, 2)}
        </span>
      )}
      {/* The hairline inside the edge, over the drawing. */}
      <span aria-hidden="true" className={cn("pointer-events-none absolute inset-0 rounded-full border border-solid", colours.ring.border)} />
    </span>
  );
});
