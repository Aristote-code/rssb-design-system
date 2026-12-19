/**
 * RSSB Link.
 *
 * Navigation: an <a href> that takes the reader to another page, another place on the page, a file
 * or another site. Three variants:
 *
 * - inline (default): a link inside a sentence. It takes the size and weight of the text around it,
 *   in the link colour, underlined, so it is told apart from its sentence by more than colour.
 * - standalone: a link on its own line or at the end of a card or row ("View all claims"), with an
 *   optional arrow, at a size of its own (sm 14/20 or md 16/24, bold like Button variant="link").
 * - cell: the record's reference standing alone in the first cell of a table row ("PA-2026-1042"):
 *   caption-medium in the link colour, no underline at rest, underlined on hover and on keyboard
 *   focus. It is never in running text (there the inline link keeps its underline): in a column of
 *   references the place and the colour say it is a link, and a column of underlines is noise.
 *
 * `external` opens the page in a new tab: it adds target="_blank" rel="noopener noreferrer", a
 * trailing export icon and the visually hidden words "(opens in a new tab)", so the change of
 * context is announced, not only drawn. Visited links are not styled: the colour never changes
 * after a click (a member pays the same contribution page every month).
 *
 * An action that changes something on this page (Remove, Show more, Resend code) is a Button,
 * with variant="link" when it has to sit in a line of text; a Link only goes somewhere.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+,
 * @radix-ui/react-slot (asChild, for a router link), the cn helper and the RSSB Icon (icon.tsx +
 * icon-data.ts). Every class is an RSSB preset class.
 */
import * as React from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cn } from "@/lib/cn";
import { Icon, type IconSize } from "./icon";

export type LinkVariant = "inline" | "standalone" | "cell";
export type LinkSize = "sm" | "md";

/**
 * Colour classes per variant and state, read by npm run check:contrast and npm run specs. Each class
 * is a semantic token of the same name. Both variants are text-link, one step darker on hover and
 * press (text-link-hover); there is no visited colour and no disabled state (a link that cannot be
 * followed is plain text). The fill is the surface behind the link.
 */
const colours: Record<LinkVariant, { fg: string; fgHover: string; fgPressed: string }> = {
  inline: {
    fg: "text-link",
    fgHover: "hover:text-link-hover",
    fgPressed: "active:text-link-hover",
  },
  standalone: {
    fg: "text-link",
    fgHover: "hover:text-link-hover",
    fgPressed: "active:text-link-hover",
  },
  cell: {
    fg: "text-link",
    fgHover: "hover:text-link-hover",
    fgPressed: "active:text-link-hover",
  },
};

/* Underlined at rest in inline and standalone (colour is never the only cue in text); the underline
   sits 4 below the baseline at the text's own thickness and turns to the hover colour with the text.
   cell shows the underline on hover and keyboard focus only. The focus ring is the RSSB ring with
   radius-sm (4). No visited style. */
const base = [
  "rounded-sm underline-offset-4 decoration-current font-sans",
  "focus-visible:focus-ring",
  "transition-colors duration-fast ease-standard motion-reduce:transition-none",
].join(" ");

/* Inline: the text around it sets the size, weight and line; the external icon sits on the line,
   16 (icon-16), 4 from the last word. */
const inline = "[&>svg]:ms-4 [&>svg]:align-middle";

/* Standalone: its own type and icon size, the same as Button variant="link" (sm caption-bold with
   16 icons, md content-bold with 20 icons), icon to label space-4. The icon is centred on the line.
   The height is the line height (20 or 24); at sm a transparent ::before reaches 2 above and below,
   so the target is 24 tall (WCAG 2.5.8). */
const standalone = "relative inline-flex items-baseline [&>svg]:self-center";
const sizes: Record<LinkSize, string> = {
  sm: "gap-4 text-caption-bold before:absolute before:inset-x-0 before:-inset-y-2 before:content-['']",
  md: "gap-4 text-content-bold",
};
const iconSize: Record<LinkSize, IconSize> = { sm: 16, md: 20 };

/* Cell: the reference in a table's first cell, caption-medium (the cell's caption-regular, one step
   heavier), no resting underline; underlined on hover and on keyboard focus. */
const cell = "text-caption-medium no-underline hover:underline focus-visible:underline";

/** The Link's own words, from the translation files. English by default. */
export type LinkText = {
  /** Read after the label of an external link, visually hidden: "(opens in a new tab)" (French "(s'ouvre dans un nouvel onglet)"). */
  newTab: string;
};
export const defaultLinkText: LinkText = {
  newTab: "(opens in a new tab)",
};

export type LinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** "inline" (default) inside a sentence: takes the text's size and weight. "standalone" on its own line, at the end of a card or a row, or as a back link: its own size, optional arrow. "cell": the record's reference alone in a table's first cell: caption-medium, underlined on hover and focus only. */
  variant?: LinkVariant;
  /** Standalone only: "sm" (14/20 bold, 16 icons) beside caption text and in card footers, "md" (16/24 bold, 20 icons, the default) beside body copy. An inline link takes the size of its sentence. */
  size?: LinkSize;
  /** Standalone only. "forward" draws arrow-right after the label (View all claims →); "back" draws arrow-left before it (← Claims). Decorative. */
  arrow?: "forward" | "back";
  /** Opens the page in a new tab: target="_blank", rel="noopener noreferrer", a trailing export icon and the visually hidden words text.newTab. Only for another site or a file the member keeps open beside the form. */
  external?: boolean;
  /** The Link's own words (what an external link reads after its label), from the translation files; English by default. */
  text?: Partial<LinkText>;
  /** @deprecated Use text.newTab. Removed in the next minor version. */
  newTabLabel?: string;
  /** Renders the single child (next/link's <Link>, a router link) with the link's styles. The child carries the href. */
  asChild?: boolean;
  /** The words of the link: where it goes ("View all claims", "contribution rates"), never "click here". */
  children: React.ReactNode;
};

export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { variant = "inline", size = "md", arrow, external = false, text: textProp, newTabLabel, asChild = false, className, target, rel, children, ...props },
  ref,
) {
  // The words: text wins over the old newTabLabel.
  const text: LinkText = { ...defaultLinkText, ...(newTabLabel !== undefined ? { newTab: newTabLabel } : {}), ...textProp };
  if (process.env.NODE_ENV !== "production") {
    if (variant === "inline" && arrow) console.warn('Link: arrow is for variant="standalone"; an inline link is part of its sentence.');
    if (variant === "cell" && (arrow || external)) console.warn('Link: a cell link is the record\'s reference alone; leave out arrow and external.');
    if (external && arrow) console.warn("Link: an external link shows the export icon; leave arrow out.");
  }

  const c = colours[variant] ?? colours.inline;
  const own = variant === "standalone";
  const icon = own ? iconSize[size] ?? 20 : 16;
  const look = variant === "cell" ? cell : cn("underline", own ? cn(standalone, sizes[size] ?? sizes.md) : inline);
  const classes = cn(base, c.fg, c.fgHover, c.fgPressed, look, className);
  const back = own && arrow === "back" && !external ? <Icon name="arrow-left" size={icon} /> : null;
  const forward = own && arrow === "forward" && !external ? <Icon name="arrow-right" size={icon} /> : null;
  const newTab = external ? (
    <>
      <span className="sr-only"> {text.newTab}</span>
      <Icon name="export" size={icon} />
    </>
  ) : null;
  const externalProps = external ? { target: target ?? "_blank", rel: rel ?? "noopener noreferrer" } : { target, rel };
  const Comp = asChild ? Slot : "a";

  return (
    <Comp ref={ref} data-rssb="link" data-variant={variant} data-size={own ? size : undefined} className={classes} {...externalProps} {...props}>
      {back}
      {asChild ? <Slottable>{children}</Slottable> : children}
      {forward}
      {newTab}
    </Comp>
  );
});
