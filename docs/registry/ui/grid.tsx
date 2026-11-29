/**
 * RSSB Grid: a responsive grid of equal columns for cards, figures and tiles, with the only column
 * changes RSSB screens use. One column on phones, two from sm (640), and the full count from lg
 * (1024): 2, 3 or 4 columns. The gap is a spacing token: 16 (default, related cards), 24 (cards in a
 * section) or 32 (groups of their own).
 *
 * Why it exists: a hand-written `grid grid-cols-4` keeps four columns on a 390 phone, and a page of
 * hand-written grids collapses at different widths. Grid has no other breakpoint, no other column
 * count and no other gap, so every grid on a screen changes at the same widths.
 *
 * Not a Stack: a row or column of things with a gap is a flex parent with a spacing class
 * (`flex flex-col gap-16`), which the RSSB preset and lint:usage already keep on the scale (see
 * DESIGN.md "Spacing and layout"). Not a page layout: the App shell and the page layouts place the
 * page; Grid places a set of like things inside it.
 *
 * Measured from Polaris InlineGrid and Atlassian's Grid primitive (columns per breakpoint, gap from
 * the space scale, items stretched to the row's height) and Untitled UI's card grids (1 / 2 / 3
 * across, 16 to 24 gap).
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and
 * the cn helper. Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";

/** The column count from lg (1024): 2, 3 or 4. Always one column below 640 and two from 640. */
export type GridColumns = 2 | 3 | 4;
/** The space between items, a spacing token: 16 (related cards, the default), 24 or 32. */
export type GridGap = 16 | 24 | 32;
/** The element: div (default), or ul / ol for a list of things (then every child is an <li>). */
export type GridElement = "div" | "ul" | "ol";

/* Tailwind finds classes as literal text, so every combination is written out. */
const columnClasses: Record<GridColumns, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};
const gapClasses: Record<GridGap, string> = {
  16: "gap-16",
  24: "gap-24",
  32: "gap-32",
};

export type GridProps = React.HTMLAttributes<HTMLElement> & {
  /** Columns from lg (1024): 2, 3 (default) or 4. One column below 640, two from 640. */
  columns?: GridColumns;
  /** Space between items: 16 (default) for related cards and figures, 24 for cards in a section, 32 between groups. */
  gap?: GridGap;
  /** div (default); ul or ol when the items are a list (figures, accounts), with an <li> per item. */
  as?: GridElement;
  /** The items. Each fills its cell and every item in a row is as tall as the tallest (give a Card inside an <li> h-full, or make the <li> a grid). */
  children: React.ReactNode;
};

/** Equal columns that go 1, then 2 from 640, then 2, 3 or 4 from 1024, with a token gap. */
export const Grid = React.forwardRef<HTMLElement, GridProps>(function Grid({ columns = 3, gap = 16, as = "div", className, children, ...props }, ref) {
  const cols: GridColumns = columnClasses[columns] ? columns : 3;
  const g: GridGap = gapClasses[gap] ? gap : 16;
  const Comp = as as React.ElementType;
  return (
    <Comp
      ref={ref}
      {...props}
      data-rssb="grid"
      data-columns={cols}
      data-gap={g}
      className={cn("grid min-w-0 grid-cols-1", columnClasses[cols], gapClasses[g], as !== "div" && "m-0 list-none p-0", className)}
    >
      {children}
    </Comp>
  );
});
