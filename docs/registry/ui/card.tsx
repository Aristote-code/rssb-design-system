"use client";

/**
 * RSSB Card and its parts.
 *
 * A bounded surface for one thing the person scans as a unit: a contribution period, a claim, a
 * dependant, an employer. Page sections are headings and dividers, not cards, and a card never sits
 * inside a card (use the subtle variant or a divider for a group inside one).
 *
 *   Card             the surface: bg-surface with a border-default edge (outline, the default), or a
 *                    quiet fill with no edge (subtle: a group inside a card or panel; bg-subtle in
 *                    light, bg-page in dark, one step darker than the card); radius-lg, no shadow. Padding space-24 from the sm breakpoint up and space-16 below it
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
};

/* The classes that draw `colours`. subtle takes bg-page in dark under the same two conditions as
   the dark tokens in tokens.css: data-theme="dark" on an ancestor (dark:), or a dark system setting
   when the page has not chosen light. */
const variantClasses: Record<CardVariant, string> = {
  outline: "bg-surface text-primary border-default",
  subtle: "bg-subtle text-primary border-transparent dark:bg-page [@media(prefers-color-scheme:dark)]:[:root:not([data-theme=light])_&]:bg-page",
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
  "relative flex min-w-0 flex-col gap-8 rounded-lg border border-solid font-sans",
  "transition-[border-color] duration-fast ease-standard motion-reduce:transition-none",
  "[&:has([data-card-link]):hover]:border-strong",
  "[&:has([data-card-link]:focus-visible)]:focus-ring",
].join(" ");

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
  /** outline (default): bg-surface with a border-default edge, radius-lg, no shadow. subtle: a quiet fill one step darker than the card (bg-subtle; bg-page in dark) and no edge, only for a group inside a card or panel. */
  variant?: CardVariant;
  /** responsive (default): space-24 from the sm breakpoint (640) up, space-16 below it. md: space-16 everywhere, for dense grids of small cards. */
  padding?: CardPadding;
  /** The element: div (default); section when the card is a region of the page, named by its CardTitle; article for a self-contained item in a feed. */
  as?: CardElement;
  /** CardHeader, any content (text, a definition list, figures) and CardFooter, in that order. */
  children: React.ReactNode;
};

/**
 * The surface that groups the content about one thing. Stacks its parts space-8 apart; a section or
 * article is named by its CardTitle (aria-labelledby).
 */
export const Card = React.forwardRef<HTMLElement, CardProps>(function Card(
  { variant = "outline", padding = "responsive", as = "div", className, children, ...props },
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
        className={cn(base, variantClasses[variant], paddings[padding], className)}
      >
        {children}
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
      {linked ? (
        <span data-part="chevron" className={cn("flex shrink-0 self-center", parts.chevron)}>
          <Icon name="chevron-right" size={20} />
        </span>
      ) : null}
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
  "after:absolute after:inset-0 after:rounded-lg after:content-['']",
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
