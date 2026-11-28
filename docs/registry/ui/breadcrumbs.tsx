"use client";

/**
 * RSSB Breadcrumbs: where a page sits in the product and the way back up, directly above the page
 * title (Claims › CLM-2026-0142 › Attachments). The WAI-ARIA APG Breadcrumb pattern:
 *
 *   <Breadcrumbs>
 *     <BreadcrumbItem href="/claims">Claims</BreadcrumbItem>
 *     <BreadcrumbItem href="/claims/CLM-2026-0142">CLM-2026-0142</BreadcrumbItem>
 *     <BreadcrumbItem>Attachments</BreadcrumbItem>
 *   </Breadcrumbs>
 *
 * A <nav aria-label="Breadcrumb"> holding an ordered list. Every ancestor is a link; the last item
 * is the current page, plain text with aria-current="page", never a link. Separators are
 * chevron-right icons, hidden from screen readers.
 *
 * Long trails: more than maxItems (4) items show the first, a "more" Button that opens a menu of
 * the hidden levels (the RSSB Dropdown menu), the parent and the current page. On phones (below
 * 640) the trail is one back link to the parent, arrow-left + its title (the RSSB Link).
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
import { Icon } from "./icon";
import { Link } from "./link";

export type BreadcrumbsLayout = "auto" | "full" | "compact";

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs. Each class is
 * a semantic token of the same name. Ancestor links are text-secondary and turn text-primary with an
 * underline on hover; the current page is text-primary at the same weight. The fill is the page or card behind the trail.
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

/* The chevrons between levels: icon-default, decorative (aria-hidden). */
const separatorColour = "text-icon-default";

/* The trail: one wrapping row, caption-medium (14/20), items and chevrons space-8 apart, lines
   space-4 apart when it wraps. */
const list = "m-0 flex list-none flex-wrap items-center gap-x-8 gap-y-4 p-0 font-sans text-caption-medium";
const itemBox = "inline-flex min-w-0 items-center gap-8";
/* Ancestor link: the underline is drawn in the transparent colour at rest and shows on hover. A
   transparent ::before reaches space-4 above and below, so the target is 28 tall while the row stays
   20. Focus ring radius-sm. */
const linkBase = [
  "relative rounded-sm break-words underline decoration-transparent underline-offset-4 hover:decoration-current",
  "before:absolute before:inset-x-0 before:-inset-y-4 before:content-['']",
  "focus-visible:focus-ring transition-colors duration-fast ease-standard motion-reduce:transition-none",
].join(" ");

// ---- BreadcrumbItem ---------------------------------------------------------------------------

type ItemContext = { current: boolean };
const BreadcrumbItemContext = React.createContext<ItemContext>({ current: false });

export type BreadcrumbItemProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "children"> & {
  /** Where the ancestor's page is. Leave it out on the current page. */
  href?: string;
  /** The current page: plain text with aria-current="page". Breadcrumbs sets it on the last item; set it only to mark another. */
  current?: boolean;
  /** Renders the single child (next/link's <Link>, a router link) as the ancestor link with its styles. The child carries the href. */
  asChild?: boolean;
  /** The exact title of the page, sentence case, as its h1 says ("Claims", "CLM-2026-0142"). */
  children: React.ReactNode;
};

/** One level of the trail: a link to an ancestor page, or the current page as text. */
export const BreadcrumbItem = React.forwardRef<HTMLAnchorElement, BreadcrumbItemProps>(function BreadcrumbItem(
  { href, current: currentProp, asChild = false, className, children, ...props },
  ref,
) {
  const ctx = React.useContext(BreadcrumbItemContext);
  const current = currentProp ?? ctx.current;
  if (current) {
    return (
      <span data-rssb="breadcrumb-item" aria-current="page" className={cn("min-w-0 break-words", colours.current.fg, className)}>
        {asChild && React.isValidElement<{ children?: React.ReactNode }>(children) ? children.props.children : children}
      </span>
    );
  }
  const l = colours.link;
  const Comp = asChild ? Slot : "a";
  return (
    <Comp ref={ref} data-rssb="breadcrumb-item" href={asChild ? undefined : href} {...props} className={cn(linkBase, l.fg, l.fgHover, l.fgPressed, className)}>
      {asChild ? <Slottable>{children}</Slottable> : children}
    </Comp>
  );
});

// ---- Breadcrumbs ------------------------------------------------------------------------------

export type BreadcrumbsProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  /** BreadcrumbItem elements, from the section the side navigation names down to the current page. Public pages without a side navigation start with "Home". */
  children: React.ReactNode;
  /** "auto" (default): the full trail from 640 up, one back link to the parent below 640. "full" always shows the trail (it wraps); "compact" always shows the back link. */
  layout?: BreadcrumbsLayout;
  /** The most items shown before the middle ones fold into the "more" menu: first, more, parent, current at 4 (the default). At least 3. */
  maxItems?: number;
  /** Accessible name of the nav landmark, from the translation files. Default "Breadcrumb". */
  label?: string;
  /** Accessible name of the "more" Button, from the translation files; {count} is replaced by the number of hidden levels (always 2 or more). Default "Show {count} more levels". */
  moreLabel?: string;
};

/** The trail of links to the pages above this one (WAI-ARIA APG Breadcrumb). */
export const Breadcrumbs = React.forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
  { children, layout = "auto", maxItems = 4, label = "Breadcrumb", moreLabel = "Show {count} more levels", className, ...props },
  ref,
) {
  const items = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<BreadcrumbItemProps>[];
  const marked = items.findIndex((item) => item.props.current);
  const currentIndex = marked >= 0 ? marked : items.length - 1;

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (items.length < 2) console.warn("Breadcrumbs: a trail needs at least the parent and the current page; leave breadcrumbs off top-level pages.");
    items.forEach((item, i) => {
      if (i !== currentIndex && !item.props.href && !item.props.asChild) console.warn("Breadcrumbs: every ancestor needs an href (or asChild with a link).");
    });
  }, [items, currentIndex]);

  const max = Math.max(3, maxItems);
  const fold = items.length > max;
  const tail = max - 2;
  const hidden = fold ? items.slice(1, items.length - tail) : [];
  const shown: (React.ReactElement<BreadcrumbItemProps> | "more")[] = fold ? [items[0], "more", ...items.slice(items.length - tail)] : items;

  const sep = <Icon name="chevron-right" size={16} className={separatorColour} />;
  const full = (
    <ol className={cn(list, layout === "auto" && "max-sm:hidden")} data-part="trail">
      {shown.map((entry, i) => {
        const isCurrent = entry !== "more" && items.indexOf(entry) === currentIndex;
        return (
          <li key={entry === "more" ? "more" : (entry.key ?? i)} className={itemBox}>
            {i > 0 ? sep : null}
            {entry === "more" ? (
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <Button variant="ghost" size="sm" iconOnly aria-label={moreLabel.replace("{count}", String(hidden.length))} className="-my-4">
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
              <BreadcrumbItemContext.Provider value={{ current: isCurrent }}>{entry}</BreadcrumbItemContext.Provider>
            )}
          </li>
        );
      })}
    </ol>
  );

  const parent = currentIndex > 0 ? items[currentIndex - 1] : null;
  const compact = parent ? (
    <div className={cn("flex font-sans", layout === "auto" && "sm:hidden")} data-part="back">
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
    <nav ref={ref} aria-label={label} data-rssb="breadcrumbs" data-layout={layout} {...props} className={cn("min-w-0", className)}>
      {layout !== "compact" ? full : null}
      {layout !== "full" ? compact : null}
    </nav>
  );
});
