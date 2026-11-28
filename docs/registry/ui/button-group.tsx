"use client";

/**
 * RSSB ButtonGroup and ButtonGroupItem.
 *
 * Two to five related actions joined into one bar, so they read as one set: Archive | Edit | Delete
 * over a record, Previous | Next on a page of results, Zoom out | Zoom in on a document. Each item is
 * a button that acts at once. An item can also be a toggle that stays pressed (aria-pressed): Bold
 * and Italic in a comment box, Show map. Choosing one view out of several (Month or Year) is a
 * SegmentedControl; a choice in a form is a RadioGroup.
 *
 *   ButtonGroup      role="group", named with aria-label (or aria-labelledby): the bar; one shared
 *                    border-soft edge, radius-button-radius on the outer corners, one shadow-control
 *   ButtonGroupItem  a native <button>: the label, an optional leading icon (linear, sized by the
 *                    group), or one icon alone (iconOnly, with aria-label). Items share their edges:
 *                    a 1px border-soft line between them
 *
 * Anatomy (measured from Untitled UI's button groups and AlignUI's button group, see
 * docs/_review/d7/measurements.md): items 36 (sm) or 40 (md) tall, 48 at lg as the Button, padding
 * 16 across, 8 between icon and label, the Outline Button's colours: white, text-secondary, hover
 * bg-muted with a text-primary label; pressed (a toggle that is on) bg-muted with a text-primary
 * label and a bold icon, as Untitled UI's "selected" and AlignUI's data-state=on.
 *
 * Keyboard: every item is its own Tab stop (a toolbar of a few actions, as the references); Enter
 * and Space press it. The focus ring sits above the neighbouring items.
 *
 * Needs: icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and Tailwind
 * preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "./icon";

/** sm 36, md 40 (default), lg 48: the Button heights, so a group lines up with the Buttons and fields beside it. */
export type ButtonGroupSize = "sm" | "md" | "lg";

/**
 * Colour tokens per state, read by npm run check:contrast and npm run specs: the Outline Button's.
 *   item     at rest text-secondary on bg-surface with the border-soft control edge; hover and
 *            press step the fill to bg-muted / bg-muted-hover with a text-primary label; disabled
 *            text-neutral-disabled with a border-soft-disabled edge
 *   pressed  a toggle that is on (aria-pressed="true"): bg-muted with a text-primary label, the
 *            icon bold, so the state is the fill, the label and the icon together
 */
const colours = {
  item: {
    bg: "bg-surface",
    fg: "text-secondary",
    border: "border-soft",
    bgHover: "hover:bg-muted",
    fgHover: "hover:text-primary",
    bgPressed: "active:bg-muted-hover",
    fgPressed: "active:text-primary",
    bgDisabled: "disabled:bg-surface",
    fgDisabled: "disabled:text-neutral-disabled",
    borderDisabled: "disabled:border-soft-disabled",
  },
  pressed: {
    bg: "bg-muted",
    fg: "text-primary",
    border: "border-soft",
    bgHover: "hover:bg-muted-hover",
    fgHover: "hover:text-primary",
    bgDisabled: "disabled:bg-muted",
    fgDisabled: "disabled:text-neutral-disabled",
    borderDisabled: "disabled:border-soft-disabled",
  },
};

/* Height, padding, label and icon per size: the Button's tokens. Padding across is the token minus
   the 1px edge, as the Button. */
const sizes: Record<ButtonGroupSize, string> = {
  sm: "h-button-sm-height gap-button-sm-gap text-button-sm-label px-[calc(var(--rssb-button-sm-padding-x)_-_var(--rssb-border-width))]",
  md: "h-button-md-height gap-button-md-gap text-button-md-label px-[calc(var(--rssb-button-md-padding-x)_-_var(--rssb-border-width))]",
  lg: "h-button-lg-height gap-button-lg-gap text-button-lg-label px-[calc(var(--rssb-button-lg-padding-x)_-_var(--rssb-border-width))]",
};
/* An icon-only item is square; the icon child takes the group's icon size. */
const square: Record<ButtonGroupSize, string> = {
  sm: "h-button-sm-height w-button-sm-height [&_svg]:size-button-sm-icon",
  md: "h-button-md-height w-button-md-height [&_svg]:size-button-md-icon",
  lg: "h-button-lg-height w-button-lg-height [&_svg]:size-button-lg-icon",
};
const iconSize: Record<ButtonGroupSize, IconSize> = { sm: 16, md: 20, lg: 20 };

const ButtonGroupContext = React.createContext<{ size: ButtonGroupSize }>({ size: "md" });

export type ButtonGroupProps = React.HTMLAttributes<HTMLDivElement> & {
  /** sm 36, md 40 (default), lg 48, for every item. Match the Buttons and fields beside the group. */
  size?: ButtonGroupSize;
  /** Two to five ButtonGroupItems. */
  children: React.ReactNode;
};

/** A bar of two to five related actions that share one edge. Name it with aria-label. */
export const ButtonGroup = React.forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup({ size = "md", className, children, ...props }, ref) {
  const s = sizes[size] ? size : "md";
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (!props["aria-label"] && !props["aria-labelledby"]) console.warn("ButtonGroup: name the group with aria-label (\"Claim actions\") or aria-labelledby.");
  }, [props]);
  return (
    <ButtonGroupContext.Provider value={{ size: s }}>
      <div
        ref={ref}
        role="group"
        {...props}
        data-rssb="button-group"
        data-size={s}
        className={cn("inline-flex max-w-full rounded-button-radius shadow-control", className)}
      >
        {children}
      </div>
    </ButtonGroupContext.Provider>
  );
});

export type ButtonGroupItemProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** RSSB icon name before the label, linear, sized by the group (16 at sm, 20 at md and lg). Bold while pressed. Decorative. */
  leadingIcon?: IconName;
  /** A square item holding one <Icon> as its child (no size: the group sets it), as the Button's iconOnly. Needs aria-label ("Zoom in"). */
  iconOnly?: boolean;
  /** Makes the item a toggle that stays on (aria-pressed): true while on, false while off. Leave it out for an action that happens once. */
  pressed?: boolean;
  /** The action's verb, one or two words: "Archive", "Edit", "Next"; with iconOnly, one <Icon>. */
  children?: React.ReactNode;
};

const itemBase = [
  "relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap border border-solid font-sans",
  // Shared edges: every item but the first pulls back over its neighbour's edge; only the outer
  // corners are rounded. The focused and hovered item sits on top so its ring and edge show whole.
  "-ms-[var(--rssb-border-width)] first:ms-0 first:rounded-s-button-radius last:rounded-e-button-radius",
  "hover:z-[1] focus-visible:z-[2] focus-visible:focus-ring",
  "transition-[background-color,color] duration-fast ease-standard motion-reduce:transition-none",
  "disabled:cursor-not-allowed",
].join(" ");

const stateClasses = (on: boolean) => {
  const c = on ? colours.pressed : colours.item;
  return [c.bg, c.fg, c.border, c.bgHover, c.fgHover, "bgPressed" in c ? c.bgPressed : "", "fgPressed" in c ? c.fgPressed : "", c.bgDisabled, c.fgDisabled, c.borderDisabled].filter(Boolean).join(" ");
};

/** One action in a ButtonGroup: a label with an optional leading icon, or one icon alone. */
export const ButtonGroupItem = React.forwardRef<HTMLButtonElement, ButtonGroupItemProps>(function ButtonGroupItem(
  { leadingIcon, iconOnly = false, pressed, type = "button", className, children, ...props },
  ref,
) {
  const { size } = React.useContext(ButtonGroupContext);
  const on = pressed === true;
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (iconOnly && !props["aria-label"] && !props["aria-labelledby"]) console.warn("ButtonGroupItem: an iconOnly item needs an aria-label that says what it does.");
  }, [iconOnly, props]);
  return (
    <button
      ref={ref}
      type={type}
      aria-pressed={pressed === undefined ? undefined : on}
      {...props}
      data-rssb="button-group-item"
      data-pressed={on ? "" : undefined}
      className={cn(itemBase, stateClasses(on), iconOnly ? square[size] : sizes[size], className)}
    >
      {leadingIcon && !iconOnly ? (
        <span aria-hidden="true" className="inline-flex">
          <Icon name={leadingIcon} size={iconSize[size]} variant={on ? "bold" : "linear"} />
        </span>
      ) : null}
      {children}
    </button>
  );
});
