"use client";

/**
 * RSSB ScrollArea.
 *
 * A box whose content scrolls inside it, with a thin scrollbar in the system's colours and a soft
 * fade at an edge where more content is hidden: a long list of employees in a card, the terms in a
 * consent step, a wide table of contributions on a phone, the pages of a document viewer. The page
 * itself never needs one; use it only where a part of the screen has a fixed height.
 *
 *   root   a <div> that takes the layout and draws the focus ring, around the viewport
 *   viewport  the <div> that scrolls on one axis (vertical, the default, or horizontal) or both. Its
 *          height (or width) comes from the layout: className="max-h-menu-max-height", or h-full
 *          in a flex column. Thin scrollbar: the thumb border-strong on a clear track, as Untitled
 *          UI's and AlignUI's thin scroll containers
 *   fade   while content is hidden past an edge, the content fades out over space-24 at that edge
 *          (a mask, so it works on any surface: bg-surface, bg-raised, bg-subtle)
 *
 * Keyboard (WCAG 2.1.1, axe scrollable-region-focusable): while its content overflows, the box is a
 * Tab stop and a named region (aria-label), so the arrow keys, Page up, Page down, Home and End
 * scroll it; the focus ring shows round it. When everything fits it is a plain <div>, not a stop.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+
 * (with autoprefixer for the -webkit- mask) and the cn helper. Every class is an RSSB preset class
 * or an arbitrary value that reads an RSSB token.
 */
import * as React from "react";
import { cn } from "@/lib/cn";

/** vertical (default): scrolls up and down. horizontal: scrolls sideways (a wide table, a row of cards). both: a large grid. */
export type ScrollAreaOrientation = "vertical" | "horizontal" | "both";

/**
 * Colour tokens, read by npm run check:contrast and npm run specs: the scrollbar thumb is
 * border-strong (3:1 and more on every surface, as the scrollbar audit asks) on a clear track.
 */
const colours = {
  thumb: {
    bg: "bg-surface",
    fg: "border-strong",
  },
};

/* Thin scrollbars: the standard properties (Chrome, Edge, Firefox) and the WebKit pseudo-elements
   (Safari). The thumb is 8 wide in Safari, "thin" elsewhere, rounded, on a clear track. */
const scrollbar = [
  "[scrollbar-width:thin] [scrollbar-color:var(--rssb-border-strong)_transparent]",
  "[&::-webkit-scrollbar]:size-8 [&::-webkit-scrollbar-track]:bg-transparent",
  "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--rssb-border-strong)]",
].join(" ");

const axis: Record<ScrollAreaOrientation, string> = {
  vertical: "overflow-y-auto overflow-x-hidden",
  horizontal: "overflow-x-auto overflow-y-hidden",
  both: "overflow-auto",
};

/* The fade: a mask from clear to opaque over the edge's fade length (space-24 while content is
   hidden past that edge, space-0 otherwise). currentColor is opaque, so only the mask's alpha counts. */
const fadeMask: Record<"y" | "x", string> = {
  y: "[mask-image:linear-gradient(to_bottom,transparent,currentColor_var(--scroll-fade-start),currentColor_calc(100%_-_var(--scroll-fade-end)),transparent)]",
  x: "[mask-image:linear-gradient(to_right,transparent,currentColor_var(--scroll-fade-start),currentColor_calc(100%_-_var(--scroll-fade-end)),transparent)]",
};

type Edges = { overflow: boolean; start: boolean; end: boolean };

export type ScrollAreaProps = React.HTMLAttributes<HTMLDivElement> & {
  /** "vertical" (default), "horizontal" or "both". */
  orientation?: ScrollAreaOrientation;
  /** Fades the content at an edge while more is hidden past it. Default true. */
  fade?: boolean;
  /** Names the region for screen readers while it scrolls ("Employees", "Terms of the pension scheme"). Required: the box becomes a Tab stop when its content overflows. */
  "aria-label"?: string;
  /** The content that scrolls. */
  children: React.ReactNode;
};

/** A fixed-height (or fixed-width) box whose content scrolls, with thin token scrollbars and fade edges. */
export const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { orientation = "vertical", fade = true, className, style, children, onScroll, ...props },
  forwardedRef,
) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [edges, setEdges] = React.useState<Edges>({ overflow: false, start: false, end: false });
  const main: "x" | "y" = orientation === "horizontal" ? "x" : "y";

  const measure = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const size = main === "y" ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth;
    const other = orientation === "both" ? el.scrollWidth - el.clientWidth > 1 : false;
    // scrollLeft is negative in right-to-left layouts: compare its size.
    const pos = Math.abs(main === "y" ? el.scrollTop : el.scrollLeft);
    const overflow = size > 1 || other;
    const next = { overflow, start: size > 1 && pos > 1, end: size > 1 && pos < size - 1 };
    setEdges((prev) => (prev.overflow === next.overflow && prev.start === next.start && prev.end === next.end ? prev : next));
  }, [main, orientation]);

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
    const mo = new MutationObserver(measure);
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [measure]);

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (edges.overflow && !props["aria-label"] && !props["aria-labelledby"]) console.warn("ScrollArea: name the region with aria-label; it is a Tab stop while its content overflows.");
  }, [edges.overflow, props]);

  const setRef = (node: HTMLDivElement | null) => {
    ref.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  const fadeVars = fade
    ? {
        "--scroll-fade-start": edges.start ? "var(--rssb-space-24)" : "var(--rssb-space-0)",
        "--scroll-fade-end": edges.end ? "var(--rssb-space-24)" : "var(--rssb-space-0)",
      }
    : null;

  /* Two boxes: the outer one takes the layout (className: the height or max height) and draws the
     focus ring, which a mask would clip; the inner one scrolls and carries the fade. */
  return (
    <div
      data-rssb="scroll-area"
      data-orientation={orientation}
      data-overflow={edges.overflow ? "" : undefined}
      className={cn("relative flex min-h-0 min-w-0 flex-col rounded-sm [&:has(>[data-part=viewport]:focus-visible)]:focus-ring", className)}
    >
      <div
        ref={setRef}
        {...(edges.overflow ? { role: "region", tabIndex: 0 } : {})}
        {...props}
        data-part="viewport"
        data-fade-start={fade && edges.start ? "" : undefined}
        data-fade-end={fade && edges.end ? "" : undefined}
        onScroll={(event) => {
          measure();
          onScroll?.(event);
        }}
        style={fadeVars ? ({ ...fadeVars, ...style } as React.CSSProperties) : style}
        className={cn("min-h-0 min-w-0 flex-1 overscroll-contain rounded-sm outline-none", axis[orientation] ?? axis.vertical, scrollbar, fade && fadeMask[main])}
      >
        {children}
      </div>
    </div>
  );
});
