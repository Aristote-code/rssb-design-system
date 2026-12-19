"use client";

/**
 * RSSB Breadcrumbs: where a page sits in the product and the way back up (Claims › CLM-2026-0142 ›
 * Attachments). In a product with a Side navigation it is the start of the Top bar (TopBar
 * breadcrumbs): the menu's section, then the list or page the person came through, then the record
 * or step; "Home" alone on the home page. It is the page's one way back: inside the App shell a page
 * has no back link of its own. On a public page it sits directly above the page title. The WAI-ARIA
 * APG Breadcrumb pattern:
 *
 *   <Breadcrumbs collapseBelow="lg">
 *     <BreadcrumbItem href="/applications" icon="document-text">Applications</BreadcrumbItem>
 *     <BreadcrumbItem href="/applications/duplicates">Possible duplicates</BreadcrumbItem>
 *     <BreadcrumbItem>Possible duplicate member</BreadcrumbItem>
 *   </Breadcrumbs>
 *
 * parentsOnly ends the trail at the parent, for a page that shows its own title under it (a record,
 * a step of a flow, a form): every item is a link, the last one the way back, so the trail never
 * repeats the title. A trail that does not fit its line folds its parents into the "more" menu
 * before its last item is ever cut.
 *
 * Two forms, one component, so a trail and a back link can never show together or disagree:
 *   full     a <nav aria-label="Breadcrumb"> holding an ordered list. Parents are quiet links
 *            (caption-regular text-secondary; text-primary with an underline on hover and keyboard
 *            focus); the current page is caption-medium text-primary, plain text with
 *            aria-current="page", never a link, cut with an ellipsis past measure-narrow (its whole
 *            name stays in the text for screen readers and in a tooltip on hover). Separators are
 *            16 chevron-right icons in icon-default, space-8 either side, hidden from screen readers.
 *   short    one back link to the parent, arrow-left + its title (the RSSB Link, standalone sm).
 *            layout="auto" shows the full form from collapseBelow ("sm", 640, by default; "lg",
 *            1024, in the Top bar) and the short form below it. A trail with no parent (a page the
 *            menu opens) has no short form: there is nowhere to go back to.
 *
 * The first item may carry its menu section's icon (icon, 20, the same as in the Side navigation),
 * so the trail visibly starts from the menu. A trail longer than maxItems (3) folds: the first item
 * and the last maxItems - 1 stay, the middle ones go behind a "more" Button that opens a menu of
 * them (the RSSB Dropdown menu). An item may also open its siblings (siblings): a small chevron
 * Button after it opens a menu of the pages beside it, the current one marked, so a person can move
 * sideways without the side menu; the current one is marked "Current". Off unless a product passes the list.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+,
 * @radix-ui/react-slot (asChild, for a router link), the cn helper, and the RSSB Icon, Button,
 * Dropdown menu and Link. Every class is an RSSB preset class.
 */
import * as React from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";
import { Icon, type IconName } from "./icon";
import { Link } from "./link";

export type BreadcrumbsLayout = "auto" | "full" | "compact";

/* useLayoutEffect in the browser, nothing on the server (the trail is measured after it is drawn). */
const useIsoLayoutEffect = typeof window === "undefined" ? () => {} : React.useLayoutEffect;

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs. Each class is
 * a semantic token of the same name. Ancestor links are text-secondary and turn text-primary with an
 * underline on hover and keyboard focus; the current page is text-primary, one weight up. The fill is
 * the page, the card or the App shell's canvas behind the trail.
 */
const colours = {
  link: {
    fg: "text-secondary",
    fgHover: "hover:text-primary",
    fgPressed: "active:text-primary",
  },
  current: {
    fg: "text-primary",
  },
};

/* The chevrons between levels and the section icon: icon-default, decorative (aria-hidden). */
const separatorColour = "text-icon-default";

/* The trail: one row, caption-regular (14/20) parents and caption-medium current, items and chevrons
   space-8 apart, lines space-4 apart if it ever wraps (a long parent; the current page is cut). */
const list = "m-0 flex list-none flex-wrap items-center gap-x-8 gap-y-4 p-0 font-sans";
const itemBox = "inline-flex min-w-0 items-center gap-8";
/* Ancestor link: the underline is drawn in the transparent colour at rest and shows on hover and on
   keyboard focus. A transparent ::before reaches space-4 above and below, so the target is 28 tall
   while the row stays 20. Focus ring radius-sm. */
const linkBase = [
  "relative inline-flex items-center gap-8 rounded-sm break-words text-caption-regular underline decoration-transparent underline-offset-4 hover:decoration-current",
  "focus-visible:decoration-current focus-visible:text-primary",
  "before:absolute before:inset-x-0 before:-inset-y-4 before:content-['']",
  "focus-visible:focus-ring transition-colors duration-fast ease-standard motion-reduce:transition-none",
].join(" ");
/* The current page: one line, cut with an ellipsis past measure-narrow (400). line-clamp, not
   truncate, so its smallest width is its longest word and a trail never forces its container wider. */
const currentBase = "inline-flex min-w-0 max-w-measure-narrow items-center gap-8 text-caption-medium";

/* Literal classes for the two forms per collapseBelow (Tailwind reads them from here). */
const FORMS = {
  sm: { full: "max-sm:hidden", short: "sm:hidden" },
  lg: { full: "max-lg:hidden", short: "lg:hidden" },
} as const;

// ---- Words ------------------------------------------------------------------------------------

/** The Breadcrumbs' own words, from the translation files. English by default. Breadcrumbs passes its text to its items. */
export type BreadcrumbsText = {
  /** The accessible name of the nav landmark: "Breadcrumb" (French "Fil d'Ariane"). */
  navigation: string;
  /** The accessible name of the "more" Button, by the number of levels it hides: "Show 2 more levels", "Show 1 more level". */
  moreLevels: (count: number) => string;
  /** Read after the current page in an item's siblings menu: "Current". */
  current: string;
};
export const defaultBreadcrumbsText: BreadcrumbsText = {
  navigation: "Breadcrumb",
  moreLevels: (count) => (count === 1 ? "Show 1 more level" : `Show ${count} more levels`),
  current: "Current",
};

// ---- BreadcrumbItem ---------------------------------------------------------------------------

type ItemContext = { current: boolean; text?: Partial<BreadcrumbsText> };
const BreadcrumbItemContext = React.createContext<ItemContext>({ current: false });

/** A page beside an item, for its siblings menu. */
export type BreadcrumbSibling = { label: string; href: string; current?: boolean };

export type BreadcrumbItemProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "children"> & {
  /** Where the ancestor's page is. Leave it out on the current page. */
  href?: string;
  /** The current page: plain text with aria-current="page". Breadcrumbs sets it on the last item; set it only to mark another. */
  current?: boolean;
  /** Renders the single child (next/link's <Link>, a router link) as the ancestor link with its styles. The child carries the href. */
  asChild?: boolean;
  /** First item only: the menu section's icon, the same as in the Side navigation, drawn 20 before the label. */
  icon?: IconName;
  /** The pages beside this one (the other pages of its menu section), for a small chevron Button after the item that opens a menu of them. The current one is marked. Off when left out. */
  siblings?: BreadcrumbSibling[];
  /** The siblings Button's name, from the translation files. Default "Pages beside this one". */
  siblingsLabel?: string;
  /** The words, from the translation files (text.current, read after the current page in the siblings menu); Breadcrumbs passes its own. English by default. */
  text?: Partial<BreadcrumbsText>;
  /** @deprecated Use text.current. Removed in the next minor version. */
  currentLabel?: string;
  /** The exact title of the page, sentence case, as its h1 says ("Claims", "CLM-2026-0142"). */
  children: React.ReactNode;
};

/* The menu of the pages beside an item: a ghost sm icon Button (chevron-down), an APG menu button. */
function Siblings({ siblings, label, current }: { siblings: BreadcrumbSibling[]; label: string; current: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="ghost" size="sm" iconOnly aria-label={label} data-part="siblings" className="-my-4">
          <Icon name="chevron-down" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {siblings.map((s) => (
          <DropdownMenuItem key={s.href} asChild trailingText={s.current ? current : undefined}>
            <a href={s.href} aria-current={s.current ? "page" : undefined}>
              {s.label}
            </a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** One level of the trail: a link to an ancestor page, or the current page as text. */
export const BreadcrumbItem = React.forwardRef<HTMLAnchorElement, BreadcrumbItemProps>(function BreadcrumbItem(
  { href, current: currentProp, asChild = false, icon, siblings, siblingsLabel = "Pages beside this one", text: textProp, currentLabel, className, children, ...props },
  ref,
) {
  const ctx = React.useContext(BreadcrumbItemContext);
  // The words: the item's text wins over the old currentLabel, which wins over the trail's text.
  const words: BreadcrumbsText = { ...defaultBreadcrumbsText, ...ctx.text, ...(currentLabel !== undefined ? { current: currentLabel } : {}), ...textProp };
  const current = currentProp ?? ctx.current;
  const glyph = icon ? (
    <span aria-hidden="true" className={cn("flex shrink-0", separatorColour)}>
      <Icon name={icon} size={20} />
    </span>
  ) : null;
  const more = siblings && siblings.length > 1 ? <Siblings siblings={siblings} label={siblingsLabel} current={words.current} /> : null;
  if (current) {
    const text = asChild && React.isValidElement<{ children?: React.ReactNode }>(children) ? children.props.children : children;
    return (
      <>
        <span data-rssb="breadcrumb-item" aria-current="page" title={typeof text === "string" ? text : undefined} className={cn(currentBase, colours.current.fg, className)}>
          {glyph}
          <span data-part="label" className="min-w-0 break-words line-clamp-1">
            {text}
          </span>
        </span>
        {more}
      </>
    );
  }
  const l = colours.link;
  const Comp = asChild ? Slot : "a";
  return (
    <>
      <Comp ref={ref} data-rssb="breadcrumb-item" href={asChild ? undefined : href} {...props} className={cn(linkBase, l.fg, l.fgHover, l.fgPressed, className)}>
        {glyph}
        {asChild ? <Slottable>{children}</Slottable> : children}
      </Comp>
      {more}
    </>
  );
});

// ---- Breadcrumbs ------------------------------------------------------------------------------

export type BreadcrumbsProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  /** BreadcrumbItem elements, from the section the side navigation names down to the current page. Public pages without a side navigation start with "Home". */
  children: React.ReactNode;
  /** "auto" (default): the full trail from collapseBelow up, one back link to the parent below it. "full" always shows the trail; "compact" always shows the back link. */
  layout?: BreadcrumbsLayout;
  /** layout="auto": the breakpoint below which the trail becomes the back link. "sm" (640, default); "lg" (1024) in the Top bar, whose strip has no room for a trail on a phone or tablet. */
  collapseBelow?: "sm" | "lg";
  /** The most items shown before the middle ones fold into the "more" menu: the first and the last maxItems - 1 stay. Default 3; at least 3. */
  maxItems?: number;
  /** The Breadcrumbs' own words (the landmark's name, the "more" Button's name, "Current"), from the translation files; English by default. Passed on to the items. */
  text?: Partial<BreadcrumbsText>;
  /** @deprecated Use text.navigation. Removed in the next minor version. */
  label?: string;
  /** @deprecated Use text.moreLevels. Removed in the next minor version. */
  moreLabel?: string;
  /** @deprecated Use text.moreLevels. Removed in the next minor version. */
  moreLabelOne?: string;
  /** The trail ends at the parent: every item is a link, the last one the way back. For a page that shows its own title under the trail (a record, a step of a flow, a form), so the trail never repeats it. The short form links to the last item. */
  parentsOnly?: boolean;
};

/** The trail of links to the pages above this one (WAI-ARIA APG Breadcrumb), and its short form, one back link. */
export const Breadcrumbs = React.forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
  { children, layout = "auto", collapseBelow = "sm", maxItems = 3, text: textProp, label, moreLabel, moreLabelOne, parentsOnly = false, className, ...props },
  ref,
) {
  // The words: text wins over the old label, moreLabel and moreLabelOne ({count} in moreLabel is the number).
  const legacy: Partial<BreadcrumbsText> = {
    ...(label !== undefined ? { navigation: label } : {}),
    ...(moreLabel !== undefined || moreLabelOne !== undefined
      ? { moreLevels: (count: number) => (count === 1 ? (moreLabelOne ?? "Show 1 more level") : (moreLabel ?? "Show {count} more levels").replace("{count}", String(count))) }
      : {}),
  };
  const words: BreadcrumbsText = { ...defaultBreadcrumbsText, ...legacy, ...textProp };
  const items = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<BreadcrumbItemProps>[];
  const marked = items.findIndex((item) => item.props.current);
  const currentIndex = parentsOnly ? items.length : marked >= 0 ? marked : items.length - 1;

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (items.length < 1) console.warn("Breadcrumbs: a trail needs at least the current page.");
    items.forEach((item, i) => {
      if (i !== currentIndex && !item.props.href && !item.props.asChild) console.warn("Breadcrumbs: every ancestor needs an href (or asChild with a link).");
    });
  }, [items, currentIndex]);

  /* Fitting: when the trail overflows its one line or the last item is cut, fold one more parent
     into the "more" menu (down to the first item, more and the last), and try the whole trail again
     when the width changes. The last item is never cut while a parent could fold instead. */
  const [fit, setFit] = React.useState(Infinity);
  const olRef = React.useRef<HTMLOListElement>(null);
  const navRef = React.useRef<HTMLElement | null>(null);
  const max = Math.max(2, Math.min(Math.max(3, maxItems), fit));
  useIsoLayoutEffect(() => {
    const ol = olRef.current;
    if (!ol || layout === "compact" || !ol.getClientRects().length) return;
    const last = ol.lastElementChild as HTMLElement | null;
    const label = last?.querySelector<HTMLElement>('[data-part="label"]');
    const cut = Boolean(label && (label.scrollHeight > label.clientHeight + 1 || label.scrollWidth > label.clientWidth + 1));
    const over = ol.scrollWidth > ol.clientWidth + 1;
    if ((over || cut) && items.length >= max && max > 2) setFit(max - 1);
  });
  React.useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === "undefined") return;
    let width = nav.getBoundingClientRect().width;
    const ro = new ResizeObserver(() => {
      const w = nav.getBoundingClientRect().width;
      if (Math.abs(w - width) > 1) {
        width = w;
        setFit(Infinity);
      }
    });
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);
  const fold = items.length > max;
  const tail = max - 1;
  const hidden = fold ? items.slice(1, items.length - tail) : [];
  const shown: (React.ReactElement<BreadcrumbItemProps> | "more")[] = fold ? [items[0], "more", ...items.slice(items.length - tail)] : items;
  const forms = FORMS[collapseBelow];

  const sep = (
    <span aria-hidden="true" className={cn("flex shrink-0", separatorColour)}>
      <Icon name="chevron-right" size={16} />
    </span>
  );
  const full = (
    <ol ref={olRef} className={cn(list, layout === "auto" && forms.full)} data-part="trail">
      {shown.map((entry, i) => {
        const isCurrent = entry !== "more" && items.indexOf(entry) === currentIndex;
        return (
          <li key={entry === "more" ? "more" : (entry.key ?? i)} className={cn(itemBox, isCurrent && "grow")}>
            {i > 0 ? sep : null}
            {entry === "more" ? (
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <Button variant="ghost" size="sm" iconOnly aria-label={words.moreLevels(hidden.length)} className="-my-4">
                    <Icon name="more" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {hidden.map((item, j) => (
                    <DropdownMenuItem key={item.key ?? j} asChild>
                      {item.props.asChild && React.isValidElement(item.props.children) ? item.props.children : <a href={item.props.href}>{item.props.children}</a>}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <BreadcrumbItemContext.Provider value={{ current: isCurrent, text: textProp }}>{entry}</BreadcrumbItemContext.Provider>
            )}
          </li>
        );
      })}
    </ol>
  );

  const parent = currentIndex > 0 ? items[Math.min(currentIndex, items.length) - 1] : null;
  const compact = parent ? (
    <div className={cn("flex font-sans", layout === "auto" && forms.short)} data-part="back">
      {parent.props.asChild && React.isValidElement(parent.props.children) ? (
        <Link variant="standalone" size="sm" arrow="back" asChild>
          {parent.props.children}
        </Link>
      ) : (
        <Link variant="standalone" size="sm" arrow="back" href={parent.props.href}>
          {parent.props.children}
        </Link>
      )}
    </div>
  ) : null;

  return (
    <nav
      ref={(node) => {
        navRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = node;
      }}
      aria-label={words.navigation} data-rssb="breadcrumbs" data-layout={layout} {...props} className={cn("min-w-0", className)}>
      {layout !== "compact" ? full : null}
      {layout !== "full" ? compact : null}
    </nav>
  );
});
