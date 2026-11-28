/**
 * RSSB Divider: a 1px rule that separates groups of content inside a page, a card, a menu or a
 * toolbar. Horizontal (default) between stacked groups, vertical between items in a row. A
 * horizontal divider can carry a short centred label ("or", "Earlier", "2025").
 *
 * Decorative by default: the space and headings already structure the page, so the rule is hidden
 * from screen readers (aria-hidden). Set decorative={false} when the rule marks a break the reader should hear (role="separator" with
 * aria-orientation; a labelled one takes its label as its name). A decorative label is read as
 * plain text, in reading order; its two lines stay hidden.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+
 * and the cn helper. Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";

export type DividerOrientation = "horizontal" | "vertical";

/**
 * Colour classes, read by npm run check:contrast and npm run specs. The rule is border-default (a
 * soft edge: decorative, it identifies nothing) and the label caption-medium in text-secondary.
 * The fill is the surface behind it.
 */
const colours = {
  default: {
    fg: "text-secondary",
    border: "border-default",
  },
};

export type DividerProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** "horizontal" (default): a full-width rule between stacked groups. "vertical": a rule as tall as its row, between items side by side (needs a flex row with items-stretch, or a height from the row). */
  orientation?: DividerOrientation;
  /** Horizontal only: a short centred label between two rules, caption-medium in text-secondary ("or", "Earlier", "2025"). From the translation files; one to three words. */
  label?: React.ReactNode;
  /** true (default): hidden from screen readers; the layout and headings carry the structure. false: role="separator" with aria-orientation, for a break the reader should hear. */
  decorative?: boolean;
};

export const Divider = React.forwardRef<HTMLDivElement, DividerProps>(function Divider(
  { orientation = "horizontal", label, decorative = true, className, ...props },
  ref,
) {
  const c = colours.default;
  const vertical = orientation === "vertical";
  if (process.env.NODE_ENV !== "production" && vertical && label) console.warn("Divider: label is for a horizontal divider; a vertical divider is a rule only.");

  const a11y = decorative ? { "aria-hidden": true as const } : { role: "separator", "aria-orientation": orientation };
  const shared = { ref, "data-rssb": "divider", "data-orientation": orientation, ...props };

  if (!vertical && label) {
    // The label is real text, read in order; the two rules around it are drawn and hidden.
    return (
      <div {...shared} {...(decorative ? {} : { role: "separator", "aria-orientation": orientation, "aria-label": typeof label === "string" ? label : undefined })} className={cn("flex w-full items-center gap-12", className)}>
        <span aria-hidden="true" className={cn("min-w-0 flex-1 border-t border-solid", c.border)} />
        <span className={cn("shrink-0 text-center font-sans text-caption-medium", c.fg)}>{label}</span>
        <span aria-hidden="true" className={cn("min-w-0 flex-1 border-t border-solid", c.border)} />
      </div>
    );
  }

  return (
    <div
      {...shared}
      {...a11y}
      className={cn(vertical ? "w-0 shrink-0 self-stretch border-l border-solid" : "h-0 w-full border-t border-solid", c.border, className)}
    />
  );
});
