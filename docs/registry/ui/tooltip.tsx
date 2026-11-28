"use client";

/**
 * RSSB Tooltip: a short text label that appears when a control is hovered or focused, such as the
 * name of an icon-only Button ("Download statement") or what a short code means. Never interactive:
 * no links, buttons or fields inside (use a Popover), and never the only place something essential
 * is said (touch screens do not show it).
 *
 *   <Tooltip content="Download statement">
 *     <Button variant="ghost" iconOnly aria-label="Download statement"><Icon name="document-download" /></Button>
 *   </Tooltip>
 *
 * Follows the WAI-ARIA APG Tooltip pattern: it opens when the trigger gets keyboard focus or after
 * the pointer rests on it (400 ms; moving between tooltips opens the next at once), stays while
 * the pointer is over the trigger or the tooltip (WCAG 1.4.13: hoverable), closes on Escape, blur,
 * pointer leave or a press; focus never moves into it. The tooltip is role="tooltip" and describes
 * the trigger (aria-describedby), except when its text is the trigger's own name (an icon-only
 * Button's aria-label): then it is not repeated.
 *
 * Needs: @radix-ui/react-tooltip (positioning, collision handling, dismiss, delay), the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import * as Primitive from "@radix-ui/react-tooltip";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/cn";

/**
 * Colour classes, read by npm run check:contrast and npm run specs. Each class is a semantic token
 * of the same name. The tooltip is the light raised surface (bg-raised + shadow-float, as menus and
 * popovers) with a border-default edge, as AlignUI's light tooltip.
 * RSSB-GAP: an inverse surface (bg-inverse, text-on-inverse) for the dark tooltip both references
 * draw by default; none exists, so the tooltip uses the raised surface.
 */
const colours: Record<"default", { bg: string; fg: string; border: string }> = {
  default: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
};

/* Radix writes these on the content while it is open; the max-width class reads them. Listed so
   lint:usage knows they are defined: they are not RSSB tokens. */
const RADIX_VARS: Record<string, string> = {
  "--radix-tooltip-content-available-width": "room across, from the trigger to the viewport edge",
};

/* space-4 between the trigger and the tooltip; space-8 kept clear of the viewport edge. */
const SIDE_OFFSET = 4;
const COLLISION_PADDING = 8;

/* Measured on AlignUI's small tooltip (14/20 text, 10 x 4 padding, 8 radius) and Untitled UI's
   (12 x 8, 8 radius, max-w-xs 320): caption-regular, space-8 across and space-4 down (28 tall on one
   line), radius-md, at most 320 wide and the room on screen; longer text wraps.
   RSSB-GAP: a tooltip-max-width token (320); menu-max-width (also 320) stands in. */
const content = [
  "z-popover rounded-md border px-8 py-4 font-sans text-caption-regular shadow-float break-words",
  "max-w-[min(var(--rssb-menu-max-width),var(--radix-tooltip-content-available-width))]",
].join(" ");

/** Shared timing for the tooltips inside it: the first opens after 400 ms, the next at once. Optional: a Tooltip outside one makes its own. */
export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return (
    <Primitive.Provider delayDuration={400} skipDelayDuration={300}>
      <ProviderFlag.Provider value={true}>{children}</ProviderFlag.Provider>
    </Primitive.Provider>
  );
}
const ProviderFlag = React.createContext(false);

export type TooltipProps = {
  /** The label: a few words, sentence case, no full stop ("Download statement"). Plain text only. */
  content: string;
  /** One focusable element: an RSSB Button (often iconOnly), a link, or a Badge or abbreviation made focusable with tabIndex={0}. */
  children: React.ReactElement;
  /** Preferred side; it flips when there is no room. */
  side?: "top" | "right" | "bottom" | "left";
  /** Alignment along that side. */
  align?: "start" | "center" | "end";
  /** Controlled open state (tests and docs). Leave out to let hover and focus drive it. */
  open?: boolean;
  /** Open on first render (uncontrolled). */
  defaultOpen?: boolean;
  /** Called with true when the tooltip opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
  /** Language of the label when it differs from the page. */
  lang?: string;
};

/* Passes the trigger props on without aria-describedby: used when the tooltip's words are already
   the trigger's accessible name, so they are not read a second time. */
const WithoutDescription = React.forwardRef<HTMLElement, { children: React.ReactElement; "aria-describedby"?: string }>(function WithoutDescription(
  { children, "aria-describedby": _described, ...props },
  ref,
) {
  return (
    <Slot {...props} ref={ref}>
      {children}
    </Slot>
  );
});

/** Wraps one focusable trigger and shows content beside it on hover and keyboard focus. */
export function Tooltip({ content: label, children, side = "top", align = "center", open, defaultOpen, onOpenChange, lang }: TooltipProps) {
  const inProvider = React.useContext(ProviderFlag);
  const child = React.Children.only(children) as React.ReactElement<{ "aria-label"?: string }>;
  // The label already names the trigger (an icon-only Button): do not read it a second time.
  const names = child.props["aria-label"] === label;
  const tip = (
    <Primitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <Primitive.Trigger asChild>{names ? <WithoutDescription>{child}</WithoutDescription> : child}</Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content
          data-rssb="tooltip"
          side={side}
          align={align}
          sideOffset={SIDE_OFFSET}
          collisionPadding={COLLISION_PADDING}
          lang={lang}
          className={cn(content, colours.default.bg, colours.default.fg, colours.default.border)}
        >
          {label}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
  return inProvider ? tip : <TooltipProvider>{tip}</TooltipProvider>;
}
