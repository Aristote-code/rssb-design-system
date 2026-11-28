/**
 * RSSB ActionFooter.
 *
 * The row of buttons that ends a form or a page: the main action last (Submit claim, Save
 * changes), the safe one before it (Cancel, Back), and an optional quiet action or status at the
 * start (Save draft, "Saved at 10:42", "Step 2 of 4"). Inline, it closes the form under its last
 * field. Sticky, it stays at the bottom of the screen while a long form scrolls, so the main action
 * is always in reach.
 *
 *   root     a <div> holding the start slot and the actions; inline: a border-default line above
 *            with space-24 over the buttons; sticky: position sticky at the bottom (z-sticky),
 *            bg-surface with the same line, space-16 round the buttons and space-16 / space-24
 *            across
 *   start    a tertiary or link Button (Save draft) or a short status line (caption-regular,
 *            text-secondary), at the start from the sm breakpoint
 *   actions  the children: secondary Button(s) then the primary Button, space-12 apart, at the end
 *
 * Below the sm breakpoint (640) the footer stacks: every Button takes the full width, the primary on
 * top, then the safe action, then the start slot, as Untitled UI's mobile form footers. The DOM
 * order stays secondary then primary, so Tab reaches the safe action first everywhere.
 *
 * Measured from Untitled UI's page and form footers (a border-secondary line, 20 above, buttons 12
 * apart) and AlignUI's modal and drawer footers (docs/_review/d7/measurements.md); RSSB uses
 * space-24 / space-16 and border-default.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and
 * the cn helper. Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";

/** inline (default): at the end of the form, under its last field. sticky: pinned to the bottom of the scrolling page or panel. */
export type ActionFooterPosition = "inline" | "sticky";
/** end (default): the actions at the end, the start slot at the start. between: the safe action at the start and the main action at the end (a step of a wizard: Back | Continue). */
export type ActionFooterAlign = "end" | "between";

/**
 * Colour tokens, read by npm run check:contrast and npm run specs: the sticky bar's fill under the
 * start slot's status text, and its top line (decorative, border-default).
 */
const colours = {
  sticky: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
};

export type ActionFooterProps = React.HTMLAttributes<HTMLDivElement> & {
  /** "inline" (default) under the last field; "sticky" pinned to the bottom while a long form scrolls. */
  position?: ActionFooterPosition;
  /** "end" (default): every action at the end. "between": the first action at the start and the last at the end (Back | Continue in a wizard). */
  align?: ActionFooterAlign;
  /** A quiet action (a tertiary or link Button: Save draft) or a short status ("Saved at 10:42"), at the start. */
  start?: React.ReactNode;
  /** The actions: the safe Button(s) first (outline or secondary), the primary Button last. One primary at most. */
  children: React.ReactNode;
};

/* Below sm every Button fills the width and the actions stack, primary on top (column-reverse). */
const stackOnPhone = "flex flex-col-reverse gap-12 sm:flex-row sm:items-center [&>[data-rssb=button]]:w-full sm:[&>[data-rssb=button]]:w-auto";

/** The buttons that end a form or a page, inline under the last field or sticky at the bottom. */
export const ActionFooter = React.forwardRef<HTMLDivElement, ActionFooterProps>(function ActionFooter(
  { position = "inline", align = "end", start, className, children, ...props },
  ref,
) {
  const sticky = position === "sticky";
  const between = align === "between";
  return (
    <div
      ref={ref}
      {...props}
      data-rssb="action-footer"
      data-position={sticky ? "sticky" : "inline"}
      className={cn(
        "flex flex-col-reverse gap-12 border-t border-solid border-default font-sans sm:flex-row sm:items-center sm:justify-between",
        sticky ? cn("sticky bottom-0 z-sticky px-16 py-16 sm:px-24", colours.sticky.bg) : "pt-24",
        className,
      )}
    >
      {start != null ? (
        <div data-part="start" className={cn("flex min-w-0 items-center justify-center text-caption-regular sm:justify-start [&>[data-rssb=button]]:w-full sm:[&>[data-rssb=button]]:w-auto", colours.sticky.fg)}>
          {start}
        </div>
      ) : null}
      <div data-part="actions" className={cn(stackOnPhone, "sm:ms-auto", between && "sm:ms-0 sm:flex-1 sm:justify-between")}>
        {children}
      </div>
    </div>
  );
});
