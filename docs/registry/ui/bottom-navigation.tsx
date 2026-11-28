"use client";

/**
 * RSSB Bottom navigation: the main navigation of the member and pensioner apps on a phone. Three to
 * five destinations in a bar at the foot of the screen, each an icon over a short label; the current
 * one is marked by the bold icon and text-link, so it is never colour alone.
 *
 *   <BottomNavigation aria-label="Main">
 *     <BottomNavigationItem href="/" icon="home-3" current>Home</BottomNavigationItem>
 *     <BottomNavigationItem href="/contributions" icon="wallet-money">Contributions</BottomNavigationItem>
 *     <BottomNavigationItem href="/claims" icon="document-text" count={1}>Claims</BottomNavigationItem>
 *     <BottomNavigationItem href="/card" icon="personalcard">Card</BottomNavigationItem>
 *     <BottomNavigationItem href="/profile" icon="profile-circle">Profile</BottomNavigationItem>
 *   </BottomNavigation>
 *
 * A <nav> landmark with a list: bg-surface with a border-default line on top, fixed to the foot of
 * the window (position="static" to place it yourself, in a frame or a preview), above the page on
 * z-sticky, with the phone's safe area (the home indicator) added under it. Items share the width
 * equally; each is a link 56 tall at least (space-8 padding, a 24 icon, space-4, a label-sm 12/16
 * label), radius-md, with the focus ring inside the bar. Rest: icon-default and text-secondary,
 * linear icon. Hover: text-primary. Current (aria-current="page"): the bold icon and the label in
 * text-link. Labels are one word ("Home", "Ahabanza"); a long one wraps to a second line (hyphenated in the lang of the page), never cut.
 *
 * A count on an item (new statements, a claim that needs an answer) is a Badge-like pill on the
 * icon's top end corner, bg-error with text-on-error in label-xs, and joins the link's name
 * ("Claims, 1 new"); dot shows a bare dot for "something new" without a number.
 *
 * Use it below breakpoint-lg (1024) only: from there the Side navigation takes over (className
 * "lg:hidden"). Leave room for it at the end of the page (pb-64 on the page's main, or more when the
 * labels can wrap).
 *
 * Measured from AlignUI v1.2 and Untitled UI tab bars inside their mobile app shells (icons 24,
 * labels 12/16 medium, 8 above and below) and the platform bars (Material 3 navigation bar: 3 to 5
 * destinations, label-medium 12/16; iOS tab bar). RSSB: no pill behind the active icon, the bold
 * icon carries the state (DESIGN.md, Icons).
 *
 * Needs: the RSSB Icon (icon.tsx, icon-data.ts), the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";

/** fixed (default): fixed to the foot of the window. static: in the flow, where you place it (a frame, a preview, a layout that pins it itself). */
export type BottomNavigationPosition = "fixed" | "static";

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs. Each class is
 * a semantic token of the same name. The bar is bg-surface with a border-default line on top. Items
 * have no fill: text-secondary (icon icon-default) at rest, text-primary on hover, text-link when
 * current. The count is bg-error with text-on-error.
 */
const colours = {
  bar: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  item: {
    bg: "bg-surface",
    fg: "text-secondary",
    fgHover: "hover:text-primary",
  },
  current: {
    bg: "bg-surface",
    fg: "text-link",
  },
  count: {
    bg: "bg-error",
    fg: "text-on-error",
  },
};

export type BottomNavigationProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  /** Three to five BottomNavigationItem, in the order of the app's main destinations; Home first, Profile or More last. */
  children: React.ReactNode;
  /** fixed (default): fixed to the foot of the window, with the safe area under it. static: in the flow. */
  position?: BottomNavigationPosition;
  /** The landmark's name. Default "Main"; from the translation files. */
  "aria-label"?: string;
};

/** The phone app's main navigation: a <nav> bar of three to five icon and label links at the foot of the screen. */
export const BottomNavigation = React.forwardRef<HTMLElement, BottomNavigationProps>(function BottomNavigation(
  { children, position = "fixed", "aria-label": ariaLabel = "Main", className, ...props },
  ref,
) {
  const items = React.Children.toArray(children).filter(React.isValidElement);
  if (process.env.NODE_ENV !== "production" && (items.length < 3 || items.length > 5)) {
    console.warn(`BottomNavigation: ${items.length} items; use three to five. Put the rest under a "More" item or in Profile.`);
  }
  const c = colours.bar;
  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      data-rssb="bottom-navigation"
      data-position={position}
      {...props}
      className={cn(
        "w-full border-0 border-t border-solid font-sans",
        /* The phone's safe area (home indicator) under the items. */
        "pb-[env(safe-area-inset-bottom)]",
        position === "fixed" && "fixed inset-x-0 bottom-0 z-sticky",
        c.bg,
        c.fg,
        c.border,
        className,
      )}
    >
      <ul className="m-0 flex list-none items-stretch gap-4 px-8 py-4">{items.map((child, i) => <li key={child.key ?? i} className="flex min-w-0 flex-1">{child}</li>)}</ul>
    </nav>
  );
});

export type BottomNavigationItemProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "children"> & {
  /** The destination. */
  href?: string;
  /** The destination's icon: linear at rest, bold when current. */
  icon: IconName;
  /** The page shown now: aria-current="page", the bold icon and text-link. One item at a time. */
  current?: boolean;
  /** Something waiting there: a number on the icon (99+ above 99), part of the link's name. */
  count?: number;
  /** Read after the count: "Claims, 1 new". Default "new"; from the translation files. */
  countLabel?: string;
  /** A dot on the icon for something new without a number. Its meaning is read from dotLabel. */
  dot?: boolean;
  /** Read after the label when dot is on: "Statements, new". Default "new". */
  dotLabel?: string;
  /** Renders the single child (next/link's <Link>, a router link) as the item; the child carries the href. */
  asChild?: boolean;
  /** One word, sentence case, from the translation files: "Home", "Ahabanza". */
  children: React.ReactNode;
};

/** One destination: an icon over a label, a link. */
export const BottomNavigationItem = React.forwardRef<HTMLAnchorElement, BottomNavigationItemProps>(function BottomNavigationItem(
  { href, icon, current = false, count, countLabel = "new", dot = false, dotLabel = "new", asChild = false, className, children, ...props },
  ref,
) {
  const hasCount = typeof count === "number" && count > 0;
  const c = current ? colours.current : colours.item;
  const own = {
    "aria-current": current ? ("page" as const) : undefined,
    "data-part": "item",
    "data-current": current ? "" : undefined,
    className: cn(
      "flex min-h-[calc(var(--rssb-space-48)_+_var(--rssb-space-8))] w-full min-w-0 flex-col items-center justify-start gap-4 rounded-md px-4 py-8 text-center no-underline",
      "outline-none focus-visible:focus-ring",
      "transition-colors duration-fast ease-standard motion-reduce:transition-none",
      c.fg,
      !current && colours.item.fgHover,
      className,
    ),
  };
  const extra = hasCount ? `, ${count} ${countLabel}` : dot ? `, ${dotLabel}` : "";
  /* The count or dot joins the link's name: as aria-label when the label is plain text ("Claims, 1
     new"), otherwise as visually hidden words after the label. */
  const named = (label: React.ReactNode) => (extra && typeof label === "string" ? { "aria-label": `${label}${extra}` } : {});
  const content = (label: React.ReactNode) => (
    <>
      <span data-part="icon" className={cn("relative flex shrink-0", current ? "text-link" : "text-icon-default")}>
        <Icon name={icon} size={24} variant={current ? "bold" : "linear"} />
        {hasCount ? (
          <span
            aria-hidden="true"
            data-part="count"
            className={cn(
              "absolute -end-8 -top-4 inline-flex h-16 min-w-16 items-center justify-center rounded-full px-4 text-label-xs tabular-nums",
              colours.count.bg,
              colours.count.fg,
            )}
          >
            {count > 99 ? "99+" : count}
          </span>
        ) : dot ? (
          <span aria-hidden="true" data-part="dot" className={cn("absolute -end-2 -top-2 rounded-full p-4", colours.count.bg)} />
        ) : null}
      </span>
      <span data-part="label" className="min-w-0 max-w-full hyphens-auto break-words text-label-sm">
        {label}
        {extra && typeof label !== "string" ? <span className="sr-only">{extra}</span> : null}
      </span>
    </>
  );
  /* asChild: the router link becomes the item; its own children are the label. */
  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<{ children?: React.ReactNode; className?: string }>;
    return React.cloneElement(child, { ...props, ...own, ...named(child.props.children), ref, className: cn(own.className, child.props.className) } as Record<string, unknown>, content(child.props.children));
  }
  return (
    <a ref={ref} href={href} {...own} {...named(children)} {...props} className={own.className}>
      {content(children)}
    </a>
  );
});
