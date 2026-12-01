"use client";

/**
 * RSSB Info tip: the small info mark beside a label, a figure, a term or a column heading that
 * opens a second, optional layer of explanation: how a figure is worked out, what a term means.
 * Never what a person needs in order to answer: that is the hint under the control (Field hint),
 * which is always the first choice. And never the only place a required instruction lives.
 *
 *   <InfoTip label="About monthly contribution" content="8% of your gross salary, split with your employer" />
 *   <InfoTip mode="popover" label="How the penalty is worked out" title="How the penalty is worked out" content={<p>…</p>} />
 *
 * An icon-only button (the info-circle icon, linear, 16: the style the icon rule gives the only icon
 * of a control) named by label ("About monthly contribution"), a 24 square target that does not grow
 * the line it sits on (it reaches 2 above and below a 20 line). mode decides what it opens, never the
 * length of the words:
 *   tooltip (default)  a few words in a Tooltip with an arrow: opens on hover and on keyboard focus,
 *                      on a tap (a second tap elsewhere closes it), closes on Escape
 *   popover            a sentence or more, or a link, in a Popover with an arrow: opens on a press
 *                      (click, tap, Enter or Space), closes on Escape, a press outside or Tab out
 *
 * Places it has: Field (info, after the label), StatCard (info, after the label), DescriptionItem
 * (info, after the term), TableHead (info, after the heading).
 *
 * Needs: tooltip.tsx and popover.tsx (and so @radix-ui/react-tooltip and @radix-ui/react-popover),
 * icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Tooltip } from "./tooltip";

/** tooltip (default): a few words, on hover, focus and tap. popover: a sentence or more (or a link), on a press. */
export type InfoTipMode = "tooltip" | "popover";

/**
 * Colour tokens per state (icon tokens by name, as FeaturedIcon's table), read by npm run
 * check:contrast and npm run specs, drawn with text-icon-default and hover:text-icon-strong: the mark in
 * icon-default at rest, icon-strong on hover with a bg-muted disc, as a ghost icon control.
 */
const colours = {
  default: {
    bg: "bg-transparent",
    fg: "icon-default",
    bgHover: "hover:bg-muted",
    fgHover: "hover:icon-strong",
  },
};

/* A 24 square round target (icon-24 box) holding a 16 mark, pulled 2 into the line above and below so
   a 20 line of text keeps its height. */
const base = [
  "relative inline-flex size-icon-24 shrink-0 items-center justify-center rounded-full align-middle -my-2 border-0 p-0 font-sans",
  "cursor-pointer focus-visible:focus-ring",
  "transition-colors duration-fast ease-standard motion-reduce:transition-none",
].join(" ");

export type InfoTipProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "content" | "children" | "title"> & {
  /** The button's name, from the translation files: "About monthly contribution". Says what it explains. */
  label: string;
  /** The explanation. tooltip: a few words, plain text ("8% of your gross salary"). popover: a sentence or more, a list or a link. */
  content: React.ReactNode;
  /** What it opens: "tooltip" (default) for a few words, "popover" for a sentence or more. The length of content never decides. */
  mode?: InfoTipMode;
  /** popover: the panel's title. Default: label. */
  title?: string;
  /** Preferred side of the tooltip or panel; it flips when there is no room. Default "top" (tooltip), "bottom" (popover). */
  side?: "top" | "right" | "bottom" | "left";
};

/** The info mark: an icon-only button that opens a Tooltip (a few words) or a Popover (a sentence or more), with an arrow. */
export const InfoTip = React.forwardRef<HTMLButtonElement, InfoTipProps>(function InfoTip({ label, content, mode = "tooltip", title, side, className, onClick, onPointerDown, ...props }, ref) {
  const [open, setOpen] = React.useState(false);
  const c = colours.default;
  const button = (extra: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button ref={ref} type="button" aria-label={label} data-rssb="info-tip" data-mode={mode} {...props} {...extra} className={cn(base, c.bg, c.bgHover, "text-icon-default hover:text-icon-strong", className)}>
      <Icon name="info-circle" size={16} />
    </button>
  );

  if (mode === "popover") {
    return (
      <Popover>
        <PopoverTrigger>{button({ onClick, onPointerDown })}</PopoverTrigger>
        <PopoverContent title={title ?? label} side={side ?? "bottom"} arrow>
          {typeof content === "string" ? <p className="m-0 text-secondary">{content}</p> : content}
        </PopoverContent>
      </Popover>
    );
  }

  if (process.env.NODE_ENV !== "production" && typeof content !== "string") console.warn('InfoTip: a tooltip holds plain text; use mode="popover" for anything more.');
  return (
    <Tooltip content={String(content)} open={open} onOpenChange={setOpen} side={side ?? "top"} arrow>
      {button({
        // Touch has no hover: a tap opens the tooltip (and keeps it open; a tap elsewhere closes it).
        onPointerDown: (event) => {
          onPointerDown?.(event);
          if (event.pointerType === "touch") event.preventDefault();
        },
        onClick: (event) => {
          onClick?.(event);
          event.preventDefault();
          setOpen(true);
        },
      })}
    </Tooltip>
  );
});
