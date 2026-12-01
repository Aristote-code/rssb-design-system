"use client";

/**
 * RSSB Card and its parts.
 *
 * A bounded surface for one thing the person scans as a unit: a contribution period, a claim, a
 * dependant, an employer. Page sections are headings and dividers, not cards, and a card never sits
 * inside a card (use the subtle variant or a divider for a group inside one).
 *
 *   Card             the surface: bg-surface with a border-default edge and radius-xl (outline, the
 *                    default: a page-level card, the main object of a page section), or a quiet fill
 *                    with no edge and radius-lg (subtle: a tile inside a card or panel; bg-subtle in
 *                    light, bg-page in dark, one step darker than the card); no shadow. A card with
 *                    an edge never holds another surface with an edge: inside it, items are subtle
 *                    tiles or plain rows divided by hairlines. Padding space-24 from the sm breakpoint up and space-16 below it
 *                    (padding="responsive", the default), or space-16 everywhere (padding="md").
 *                    Its parts stack space-8 apart.
 *   CardHeader       the eyebrow (optional), the title and an optional description, with an optional
 *                    action at the end (a tertiary sm Button "Change", a "View all" link)
 *   CardTitle        the heading (h3 by default; pick the level by the page outline): content-bold
 *                    (md, the default) or feature-bold (lg, a panel title). With href it is a link
 *                    card: the title's link is stretched over the whole card (one target, one name),
 *                    the header ends with chevron-right, the edge turns border-strong on hover and the
 *                    focus ring is drawn round the card
 *   CardDescription  supporting copy: caption-regular in text-secondary
 *   CardFooter       the forward action, space-16 under the content: one link sm Button, whose label
 *                    starts at the content edge, in line with the title and text above it
 *   CardMedia        a picture for the card's media slot (Card media): an image with a fixed ratio
 *                    (16:9, the default, or 4:3), cropped to cover, on a bg-subtle fill while it
 *                    loads; alt text required, or decorative. At the top of the card (mediaPosition
 *                    "top", the default) it runs to the card's edges under its top corners; at the
 *                    start ("start") it takes two fifths of the card from the sm breakpoint, at
 *                    least its ratio's height and the card's full height, and sits on top below sm. Never a link of its own: in a
 *                    link card the stretched title link covers the picture too, so the card stays one
 *                    target
 *   CardSelectable   a card that is one option of a RadioGroup or CheckboxGroup: it wraps a real
 *                    Radio or Checkbox, shown at the start in every state, and stretches that option's
 *                    <label> over the whole card, so a press anywhere chooses it. Chosen: the checked
 *                    control, a bg-primary-subtle fill and a border-selected edge, and the description
 *                    turns text-primary on the tint. Optional: an icon in a 40 shell at the start (the
 *                    control then moves to the end, as Untitled UI's icon cards), and a price or
 *                    figure inline after the label, inside the option's name
 *
 * Measured from the references (docs/_review/card/measurements.md): Untitled UI's card surfaces
 * (radius 12, a 1px edge, padding 16 to 24, parts 8 apart; radio cards 16 inside and 12 apart, the
 * control at the start) and RSSB's own card (padding 24, gap 8). AlignUI v1.2 has no card.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+, the
 * cn helper and icon.tsx + icon-data.ts beside this file. CardSelectable also needs radio.tsx or
 * checkbox.tsx (and field.tsx) for the control it wraps. Every class is an RSSB preset class or,
 * where the preset has none (padding minus the border, the selectors that read the wrapped
 * control's state), an arbitrary value built from RSSB tokens.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";

/** outline (default): bg-surface with a border-default edge. subtle: a quiet fill (bg-subtle; bg-page in dark), no edge, for a group inside a card or panel. */
export type CardVariant = "outline" | "subtle";
/** responsive (default): space-24 from the sm breakpoint up, space-16 below. md: space-16 everywhere (dense grids). */
export type CardPadding = "responsive" | "md";
/** The element the card is: div (default), section (a region named by its title) or article (a self-contained item in a feed). */
export type CardElement = "div" | "section" | "article";
/** The title's heading level, chosen by the page outline (never by size). */
export type CardTitleElement = "h2" | "h3" | "h4";
/** md (default): content-bold, the card title. lg: feature-bold, the title of a large panel. */
export type CardTitleSize = "md" | "lg";
/** Where the media slot sits: top (default), or start (beside the content from the sm breakpoint, on top below it). */
export type CardMediaPosition = "top" | "start";
/** The picture's ratio: 16:9 (default) or 4:3. */
export type CardMediaRatio = "16:9" | "4:3";

/**
 * Colour tokens per variant, read by npm run check:contrast and npm run specs. bg = the card's fill,
 * bgDark = its fill in the dark theme when that is another token, fg = the text on it (titles;
 * descriptions and the eyebrow are text-secondary, listed in `parts`), border = its edge.
 * border-default is a decorative edge (its usage note says "Visible on"): a card is not a control,
 * so its edge is not held to 3:1. subtle has no edge (border-transparent keeps the box the same size,
 * so a hover edge on a subtle link card does not move anything).
 *
 * subtle is one step darker than the surface it sits in, in both themes: bg-subtle (neutral-50) in
 * a white card in light, bg-page (neutral-900) in a neutral-800 card in dark, because bg-subtle is
 * neutral-800 in dark, the same as bg-surface. bg-subtle itself is not changed: it also fills hover
 * rows, table headers and disabled fields. bg-page keeps chips, tags, Skeleton shapes and the
 * ProgressBar track (bg-muted) and dividers (border-default) visible inside the group, and the group
 * visible on bg-raised (a dialog). text-primary, text-secondary and text-muted are read on both
 * fills (their usage notes name bg-subtle and bg-page), so check:contrast covers every pair.
 */
const colours: Record<CardVariant, { bg: string; bgDark?: string; fg: string; border?: string }> = {
  outline: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  subtle: {
    bg: "bg-subtle",
    bgDark: "bg-page",
    fg: "text-primary",
  },
};

/**
 * Tokens of the parts and the interactive states, for the docs and card.test.mjs (which checks the
 * rendered colours against them in both themes). Every pair is one a token's usage note names, so
 * npm run check:contrast covers it: text-secondary and text-muted on bg-surface and bg-subtle,
 * text-primary and border-selected on bg-primary-subtle, border-strong and icon-default on
 * bg-surface. A selectable card's icon shell keeps bg-surface in every state (the bulk icon-brand
 * mark is read on bg-surface, never on the tint), with a border-default edge; its price is
 * text-secondary at rest, text-primary on the tint (text-secondary is not read on
 * bg-primary-subtle) and text-neutral-disabled with the faded label.
 */
const parts = {
  eyebrow: "text-secondary",
  title: "text-primary",
  description: "text-secondary",
  chevron: "text-icon-default",
  linkHoverEdge: "border-strong",
  selectableEdge: "border-default",
  selectableHoverEdge: "border-strong",
  selectedFill: "bg-primary-subtle",
  selectedEdge: "border-selected",
  selectedDescription: "text-primary",
  disabledFill: "bg-subtle",
  price: "text-secondary",
  selectedPrice: "text-primary",
  disabledPrice: "text-neutral-disabled",
  iconShellFill: "bg-surface",
  iconShellEdge: "border-default",
  icon: "text-icon-brand",
  mediaFill: "bg-subtle",
};

/* The classes that draw `colours`. subtle takes bg-page in dark under the same two conditions as
   the dark tokens in tokens.css: data-theme="dark" on an ancestor (dark:), or a dark system setting
   when the page has not chosen light. */
const variantClasses: Record<CardVariant, string> = {
  outline: "rounded-xl bg-surface text-primary border-default",
  subtle: "rounded-lg bg-subtle text-primary border-transparent dark:bg-page [@media(prefers-color-scheme:dark)]:[:root:not([data-theme=light])_&]:bg-page",
};

/* Padding per value: the space token minus the 1px edge, so the content sits exactly space-16 or
   space-24 from the outer edge (as Untitled's inset ring and the RSSB Figma's inside stroke). */
const paddings: Record<CardPadding, string> = {
  responsive: "p-[calc(var(--rssb-space-16)_-_var(--rssb-border-width))] sm:p-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))]",
  md: "p-[calc(var(--rssb-space-16)_-_var(--rssb-border-width))]",
};

/* The surface. relative: the stretched title link of a link card covers it. A link card (one with a
   [data-card-link] inside) draws border-strong on hover and the focus ring round the whole card
   while its link has keyboard focus. */
const base = [
  "relative flex min-w-0 flex-col border border-solid font-sans",
  "transition-[border-color] duration-fast ease-standard motion-reduce:transition-none",
  "[&:has([data-card-link]):hover]:border-strong",
  "[&:has([data-card-link]:focus-visible)]:focus-ring",
].join(" ");

/* A card with a picture: the card clips its children to its own corners (so the picture takes the
   card's radius on its outer corners and nothing else), no padding of its own and no gap: the
   picture runs to the edges and the content sits in a padded body. start: a row from sm, the
   picture two fifths of the card: at least its ratio's height (the card grows to it), and the
   card's full height when the content is taller (still cropped to cover). */
const withMedia: Record<CardMediaPosition, string> = {
  top: "overflow-hidden",
  start: "overflow-hidden sm:flex-row",
};
const mediaSlot: Record<CardMediaPosition, string> = {
  top: "flex min-w-0 shrink-0 flex-col",
  start: "flex min-w-0 shrink-0 flex-col sm:w-2/5 sm:[&>[data-rssb=card-media]]:h-full",
};

/* ---- Context: the title and description ids, for aria-labelledby and aria-describedby ---------- */

type CardState = {
  titleId: string;
  descriptionId: string;
  hasTitle: boolean;
  descriptions: string[];
  setTitle: (on: boolean) => void;
  addDescription: (id: string) => () => void;
};
const CardContext = React.createContext<CardState | null>(null);

/* ---- Card ----------------------------------------------------------------------------------------- */

export type CardProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  /** outline (default): bg-surface with a border-default edge, radius-xl, no shadow: a page-level card. subtle: a quiet fill one step darker than the card (bg-subtle; bg-page in dark), no edge, radius-lg, only for a tile or group inside a card or panel. An outline card never holds another outline card, a ListRowCard or a Table. */
  variant?: CardVariant;
  /** responsive (default): space-24 from the sm breakpoint (640) up, space-16 below it. md: space-16 everywhere, for dense grids of small cards. */
  padding?: CardPadding;
  /** The element: div (default); section when the card is a region of the page, named by its CardTitle; article for a self-contained item in a feed. */
  as?: CardElement;
  /** A picture for the card: one CardMedia. It runs to the card's edges, at the top (or the start, with mediaPosition). Only where a picture earns its place (news, a service with a recognisable place or thing); never stock pictures as decoration. */
  media?: React.ReactNode;
  /** top (default): the picture above the content. start: beside it from the sm breakpoint (two fifths of the card, its full height), on top below. */
  mediaPosition?: CardMediaPosition;
  /** CardHeader, any content (text, a definition list, figures) and CardFooter, in that order. */
  children: React.ReactNode;
};

/**
 * The surface that groups the content about one thing. Stacks its parts space-8 apart; a section or
 * article is named by its CardTitle (aria-labelledby).
 */
export const Card = React.forwardRef<HTMLElement, CardProps>(function Card(
  { variant = "outline", padding = "responsive", as = "div", media, mediaPosition = "top", className, children, ...props },
  ref,
) {
  const auto = React.useId().replace(/:/g, "");
  const [hasTitle, setHasTitle] = React.useState(false);
  const [descriptions, setDescriptions] = React.useState<string[]>([]);
  const setTitle = React.useCallback((on: boolean) => setHasTitle(on), []);
  const addDescription = React.useCallback((id: string) => {
    setDescriptions((list) => (list.includes(id) ? list : [...list, id]));
    return () => setDescriptions((list) => list.filter((x) => x !== id));
  }, []);
  const state = React.useMemo<CardState>(
    () => ({ titleId: `card-${auto}-title`, descriptionId: `card-${auto}-description`, hasTitle, descriptions, setTitle, addDescription }),
    [auto, hasTitle, descriptions, setTitle, addDescription],
  );
  const Element = as;
  const named = as !== "div" && hasTitle && !props["aria-label"] && !props["aria-labelledby"];
  return (
    <CardContext.Provider value={state}>
      <Element
        ref={ref as React.Ref<HTMLDivElement>}
        aria-labelledby={named ? state.titleId : undefined}
        {...props}
        data-rssb="card"
        data-variant={variant}
        data-padding={padding}
        data-media={media ? mediaPosition : undefined}
        className={cn(base, variantClasses[variant], media ? withMedia[mediaPosition] : cn("gap-8", paddings[padding]), className)}
      >
        {media ? (
          <>
            <div data-part="media" className={mediaSlot[mediaPosition]}>
              {media}
            </div>
            <div data-part="body" className={cn("flex min-w-0 flex-1 flex-col gap-8", paddings[padding])}>
              {children}
            </div>
          </>
        ) : (
          children
        )}
      </Element>
    </CardContext.Provider>
  );
});

/* ---- CardHeader ----------------------------------------------------------------------------------- */

export type CardHeaderProps = React.HTMLAttributes<HTMLDivElement> & {
  /** A short category line above the title, in sentence case: "Pension", "Medical insurance". caption-medium in text-secondary (never the link colour, never upper case). */
  eyebrow?: React.ReactNode;
  /** One action at the end of the header for the whole card: a tertiary sm Button ("Change") or a "View all" link. Not in a link card. */
  action?: React.ReactNode;
  /** CardTitle, then an optional CardDescription. */
  children: React.ReactNode;
};

/**
 * The top of a card: the eyebrow, the title and an optional description, space-4 apart, and an
 * optional action at the end. A link card's header ends with chevron-right instead.
 */
export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader({ eyebrow, action, className, children, ...props }, ref) {
  const linked = React.Children.toArray(children).some(
    (child) => React.isValidElement<CardTitleProps>(child) && child.type === CardTitle && Boolean(child.props.href),
  );
  if (process.env.NODE_ENV !== "production" && linked && action) {
    console.warn("CardHeader: a link card (CardTitle href) is one link; leave out action, or drop href and keep the action.");
  }
  return (
    <div ref={ref} {...props} data-part="header" className={cn("flex min-w-0 items-start gap-16", className)}>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        {eyebrow ? (
          <p data-part="eyebrow" className={cn("m-0 break-words text-caption-medium", parts.eyebrow)}>
            {eyebrow}
          </p>
        ) : null}
        {children}
      </div>
      {action && !linked ? (
        <div data-part="action" className="flex shrink-0 flex-wrap items-center gap-8">
          {action}
        </div>
      ) : null}
      {/* The chevron of a link card. Always drawn, shown by CSS when the header holds a card link: a
          CardTitle passed from a server component reaches this client component as a reference, so
          comparing child.type with CardTitle cannot see it; the rendered link can. */}
      {action && !linked ? null : (
        <span data-part="chevron" className={cn("hidden shrink-0 self-center [[data-part=header]:has([data-card-link])>&]:flex", parts.chevron)}>
          <Icon name="chevron-right" size={20} />
        </span>
      )}
    </div>
  );
});

/* ---- CardTitle ------------------------------------------------------------------------------------ */

const titleSizes: Record<CardTitleSize, string> = {
  md: "text-content-bold",
  lg: "text-feature-bold",
};

/* The stretched link: its ::after covers the card (the Card is relative), so the whole card is one
   target and the link's name is the title alone. Its own outline gives way to the ring the Card
   draws round itself while the link has keyboard focus. */
const titleLink = [
  "text-primary no-underline",
  "after:absolute after:inset-0 after:rounded-xl after:content-[''] [[data-variant=subtle]_&]:after:rounded-lg",
  "focus-visible:outline-none",
].join(" ");

export type CardTitleProps = React.HTMLAttributes<HTMLHeadingElement> & {
  /** The heading element, by the page outline: h3 (default) under a section h2, h2 when cards are the page's main sections, h4 under an h3. */
  as?: CardTitleElement;
  /** md (default): content-bold, the card title. lg: feature-bold, for a large panel. Size never sets the heading level. */
  size?: CardTitleSize;
  /** Makes it a link card: the whole card goes to this address, the title is the link's name and the card's descriptions describe it. Nothing else in the card may be interactive. */
  href?: string;
  /** The thing the card is about, not its type: "November 2026 contribution", not "Contribution card". */
  children: React.ReactNode;
};

/** The card's heading. With href, the whole card is one link named by the title. */
export const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle(
  { as = "h3", size = "md", href, id: idProp, className, children, ...props },
  ref,
) {
  const card = React.useContext(CardContext);
  const id = idProp ?? card?.titleId;
  const setTitle = card?.setTitle;
  React.useEffect(() => {
    if (!setTitle || idProp) return;
    setTitle(true);
    return () => setTitle(false);
  }, [setTitle, idProp]);
  const Heading = as;
  const describedBy = card?.descriptions.length ? card.descriptions.join(" ") : undefined;
  return (
    <Heading ref={ref} id={id} {...props} data-part="title" className={cn("m-0 break-words", titleSizes[size], parts.title, className)}>
      {href ? (
        <a href={href} data-card-link="" aria-describedby={describedBy} className={titleLink}>
          {children}
        </a>
      ) : (
        children
      )}
    </Heading>
  );
});

/* ---- CardDescription ------------------------------------------------------------------------------ */

export type CardDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

/** Supporting copy under the title (inside CardHeader) or in the body: caption-regular, text-secondary. Describes the link of a link card. */
export const CardDescription = React.forwardRef<HTMLParagraphElement, CardDescriptionProps>(function CardDescription({ id: idProp, className, ...props }, ref) {
  const card = React.useContext(CardContext);
  const auto = React.useId().replace(/:/g, "");
  const id = idProp ?? `card-description-${auto}`;
  const addDescription = card?.addDescription;
  React.useEffect(() => (addDescription ? addDescription(id) : undefined), [addDescription, id]);
  return <p ref={ref} id={id} {...props} data-part="description" className={cn("m-0 break-words text-caption-regular", parts.description, className)} />;
});

/* ---- CardFooter ----------------------------------------------------------------------------------- */

export type CardFooterProps = React.HTMLAttributes<HTMLDivElement>;

/** The card's forward action, space-16 under the content (the card's space-8 gap plus space-8): one link sm Button (`<Button variant="link" size="sm">`), verb and noun ("Pay contribution"), whose label lines up with the content edge. Wraps. */
export const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(function CardFooter({ className, ...props }, ref) {
  return <div ref={ref} {...props} data-part="footer" className={cn("mt-8 flex min-w-0 flex-wrap items-center gap-8", className)} />;
});

/* ---- CardMedia ------------------------------------------------------------------------------------ */

/* The picture's box per ratio; the image covers it, cropped. */
const ratios: Record<CardMediaRatio, string> = {
  "16:9": "aspect-video",
  "4:3": "aspect-[4/3]",
};

export type CardMediaProps = Omit<React.ImgHTMLAttributes<HTMLImageElement>, "alt" | "children"> & {
  /** The picture's address. */
  src: string;
  /** 16:9 (default) or 4:3. The picture is cropped to cover the box. */
  ratio?: CardMediaRatio;
  /** What the picture shows that the words do not: "The RSSB branch on the main road in Musanze". Required unless decorative. */
  alt?: string;
  /** The picture adds nothing the title does not say (most link cards): alt="" and hidden from screen readers. Give alt or decorative, never neither. */
  decorative?: boolean;
};

/**
 * A picture for a Card's media slot: an <img> with a fixed ratio, cropped to cover, on a bg-subtle
 * fill while it loads. alt is required, or decorative. Pass it as the Card's media.
 */
export const CardMedia = React.forwardRef<HTMLImageElement, CardMediaProps>(function CardMedia(
  { src, ratio = "16:9", decorative, alt, className, ...props },
  ref,
) {
  if (process.env.NODE_ENV !== "production" && !decorative && !alt?.trim()) {
    console.warn('CardMedia: say what the picture shows in alt, or mark it decorative (decorative alone, no alt) when the title already says it.');
  }
  return (
    <span data-rssb="card-media" data-ratio={ratio} className={cn("relative block w-full overflow-hidden", parts.mediaFill, ratios[ratio])}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={ref} src={src} alt={decorative ? "" : alt} {...props} data-part="image" className={cn("absolute inset-0 block size-full object-cover", className)} />
    </span>
  );
});

/* ---- CardSelectable ------------------------------------------------------------------------------- */

/* The wrapped control's root is the card's only child element: Radio and Checkbox both put
   data-state (checked | unchecked | indeterminate) and data-disabled on it, so the card reads the
   option's state with :has() (written out in full below: Tailwind finds classes as literal text). */
const selectable = [
  "relative min-w-0 rounded-lg border border-solid font-sans",
  "transition-[background-color,border-color] duration-fast ease-standard motion-reduce:transition-none",
  // Content 16 from the outer edge: space-16 minus the edge at the sides; top and bottom also minus
  // the option row's own space-8 (the row is at least 40 tall).
  "px-[calc(var(--rssb-space-16)_-_var(--rssb-border-width))] py-[calc(var(--rssb-space-8)_-_var(--rssb-border-width))]",
  // At rest, and the hover edge while it can still be chosen.
  "bg-surface border-default",
  "[&:has(>[data-state=unchecked]:not([data-disabled])):hover]:border-strong",
  // Chosen: the tint and the selected edge; the description turns text-primary on the tint.
  "[&:has(>[data-state=checked]:not([data-disabled]))]:bg-primary-subtle [&:has(>[data-state=checked]:not([data-disabled]))]:border-selected",
  "[&:has(>[data-state=checked]:not([data-disabled]))>[data-state]>label_[data-part=description]]:text-primary",
  // Disabled: the quiet fill of a disabled selection box; the faded control says the rest.
  "[&:has(>[data-disabled])]:bg-subtle",
  // The option's <label> covers the whole card: a press anywhere chooses it.
  "[&>[data-state]>label]:after:absolute [&>[data-state]>label]:after:inset-0 [&>[data-state]>label]:after:rounded-lg [&>[data-state]>label]:after:content-['']",
  // A follow-up field (Radio reveal) sits above that cover, so it can be typed in.
  "[&_[data-part=reveal]]:relative",
  // Stacked straight inside a RadioGroup or CheckboxGroup: 12 apart. In a grid of your own, its gap decides.
  "[[data-part=options]>&+&]:mt-12",
  // The price after the label: one step lighter than the label, text-primary on the tint, faded with the label.
  "[&_[data-part=price]]:text-secondary [&>[data-size=sm]_[data-part=price]]:text-caption-regular [&>[data-size=md]_[data-part=price]]:text-content-regular",
  "[&:has(>[data-state=checked]:not([data-disabled]))_[data-part=price]]:text-primary [&>[data-disabled]_[data-part=price]]:text-neutral-disabled",
].join(" ");

/* With an icon (Untitled UI's icon cards): the shell at the start, the option filling the rest, and
   the option's control moved to its end (its row becomes words | control). */
const withIcon = [
  "flex items-start gap-12",
  "[&>[data-state]]:flex-1",
  "[&>[data-state]>label]:w-full [&>[data-state]>label]:grid-cols-[minmax(0,1fr)_auto]",
  "[&>[data-state]>label>:first-child]:order-last",
  // A follow-up field starts where the words start: no line under a control that is now at the end.
  "[&_[data-part=reveal]]:ms-0 [&_[data-part=reveal]]:border-s-0 [&_[data-part=reveal]]:ps-0",
].join(" ");

/* The icon shell: 40 square, radius-md, bg-surface with a border-default edge in every state, the
   bulk 20 icon in icon-brand. space-8 from the top, level with the option's first line. */
const iconShell = "mt-8 flex size-avatar-40 shrink-0 items-center justify-center rounded-md border border-solid border-default bg-surface text-icon-brand";

export type CardSelectableProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Exactly one option: a Radio (inside a RadioGroup, one choice) or a Checkbox with a value (inside a CheckboxGroup, several). Its label and description are the card's words. */
  children: React.ReactElement<{ label?: React.ReactNode }>;
  /** An RSSB icon name that tells the options apart at a glance (bank, wallet-money, tick-circle), drawn bulk in a 40 shell at the start of the card. The control then moves to the end. Give every card in the group an icon, or none. Decorative: hidden from screen readers. */
  icon?: IconName;
  /** A price or figure shown inline after the label, one step lighter: "RWF 3,000 a month", "7.5% of salary". It is part of the option's name, so it is read with the label. */
  price?: React.ReactNode;
};

/**
 * One option of a RadioGroup or CheckboxGroup drawn as a card. The Radio or Checkbox it wraps stays
 * the real control (keyboard, focus ring, form data, errors); the card adds the surface, the tint
 * and edge when chosen, and makes the whole card the option's target.
 */
export const CardSelectable = React.forwardRef<HTMLDivElement, CardSelectableProps>(function CardSelectable({ icon, price, className, children, ...props }, ref) {
  if (process.env.NODE_ENV !== "production" && React.Children.count(children) !== 1) {
    console.warn("CardSelectable: wrap exactly one Radio or Checkbox.");
  }
  const hasPrice = price !== undefined && price !== null && price !== false && price !== "";
  // The price goes inside the option's label, so it is part of the control's name.
  const option =
    hasPrice && React.isValidElement(children)
      ? React.cloneElement(children, {
          label: (
            <>
              {children.props.label}{" "}
              <span data-part="price" className="break-words">
                {price}
              </span>
            </>
          ),
        })
      : children;
  return (
    <div ref={ref} {...props} data-rssb="card-selectable" data-with-icon={icon ? "" : undefined} className={cn(selectable, icon && withIcon, className)}>
      {icon ? (
        <span aria-hidden="true" data-part="icon" className={iconShell}>
          <Icon name={icon} size={20} variant="bulk" />
        </span>
      ) : null}
      {option}
    </div>
  );
});
