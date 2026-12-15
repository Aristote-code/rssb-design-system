"use client";

/**
 * RSSB Pagination, PaginationSummary and PaginationPageSize.
 *
 * Moves between the pages of a long list: claims, contributions, members. A <nav> landmark with a
 * list inside: Previous, the page numbers (first, last, the current page and one page each side of
 * it, an ellipsis for the gaps), then Next. Previous and Next always show their word with an arrow.
 * Below the sm breakpoint (640) the numbers give way to "Page 3 of 10" between the two buttons.
 *
 * Pages are links by default (getHref): the page is in the URL, so it can be shared and the Back
 * button works. Lists that are not addressed by URL pass onPageChange and the pages are buttons.
 * The current page is not a link: it is marked with aria-current="page". On the first page
 * Previous is disabled, on the last page Next.
 *
 * Two parts sit beside it in a table footer: PaginationSummary ("1–10 of 248", announced politely
 * when it changes) and PaginationPageSize ("Rows per page" with a menu of 10, 25 and 50).
 *
 * PaginationLoadMore is the other way through a long list, for feeds and phone lists where pages
 * get in the way (a member's payment history, notifications, an officer's activity log): "Showing
 * 20 of 248" (caption-regular text-secondary, announced politely) over a "Load more" Button outline,
 * centred under the list, 12 apart. While loading the Button shows its spinner and keeps focus; once
 * everything is shown the Button goes and the line says "Showing all 248".
 *
 * Anatomy (Untitled UI's table pagination, measured): Previous at the start, the numbers centred,
 * Next at the end; page items square at the control height (36 at sm, 40 at md), radius-md, 4
 * apart; labels caption-medium text-secondary, the current page bg-primary-subtle text-link
 * caption-bold.
 *
 * Needs: button.tsx, dropdown-menu.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "./dropdown-menu";

/** sm 36: dense desktop tables with sm controls. md 40 (default): every other list. Items and Previous / Next match the Button heights. */
export type PaginationSize = "sm" | "md";
/** auto (default): numbers from the sm breakpoint (640) up, "Page 3 of 10" below it. full: numbers at every width. compact: "Page 3 of 10" at every width (a card, a side panel). */
export type PaginationLayout = "auto" | "full" | "compact";

/** Every word Pagination and its parts print, from the product's translation files. */
export type PaginationText = {
  /** The Previous button: "Previous" (French "Précédent"). */
  previous: string;
  /** The Next button: "Next" (French "Suivant"). */
  next: string;
  /** The accessible name of a page number: "Page 3". */
  page: (page: number) => string;
  /** The compact layout's position: "Page 3 of 10". */
  pageOf: (page: number, pageCount: number) => string;
  /** PaginationSummary: "1–10 of 248", or "0 of 0" for an empty list (numbers already formatted). */
  range: (from: string, to: string, total: string) => string;
  /** PaginationPageSize label: "Rows per page". */
  rowsPerPage: string;
  /** PaginationLoadMore's button: "Load more" (French "Afficher plus"). */
  loadMore: string;
  /** PaginationLoadMore's count while more remain: "Showing 20 of 248" (numbers already formatted). */
  shownOf: (shown: string, total: string) => string;
  /** PaginationLoadMore's count once everything is shown: "Showing all 248". */
  shownAll: (total: string) => string;
};

/** The English words. Pass a Partial<PaginationText> in text to translate. */
export const defaultPaginationText: PaginationText = {
  previous: "Previous",
  next: "Next",
  page: (page) => `Page ${page}`,
  pageOf: (page, pageCount) => `Page ${page} of ${pageCount}`,
  range: (from, to, total) => (total === "0" ? "0 of 0" : `${from}–${to} of ${total}`),
  rowsPerPage: "Rows per page",
  loadMore: "Load more",
  shownOf: (shown, total) => `Showing ${shown} of ${total}`,
  shownAll: (total) => `Showing all ${total}`,
};

/**
 * Colour tokens per part and state, read by npm run check:contrast and npm run specs.
 *   item      a page number at rest (on the surface the pagination sits on) and on hover
 *   current   the current page
 *   ellipsis  the "…" between page numbers
 *   text      "Page 3 of 10", the summary and the "Rows per page" label
 * Previous, Next and the rows-per-page trigger are Button outline: their colours are Button's.
 */
const colours = {
  item: {
    bg: "bg-surface",
    fg: "text-secondary",
    bgHover: "bg-muted",
    fgHover: "text-primary",
  },
  current: {
    bg: "bg-primary-subtle",
    fg: "text-link",
  },
  ellipsis: {
    bg: "bg-surface",
    fg: "text-muted",
  },
  text: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
};

/* Page items: square at the Button height, growing for two- and three-digit pages. */
const sizes: Record<PaginationSize, string> = {
  sm: "h-button-sm-height min-w-button-sm-height",
  md: "h-button-md-height min-w-button-md-height",
};

const item = cn(
  "inline-flex shrink-0 items-center justify-center rounded-md px-8 font-sans text-caption-medium tabular-nums no-underline",
  "transition-colors duration-fast ease-standard motion-reduce:transition-none focus-visible:focus-ring",
  colours.item.fg,
  "hover:bg-muted hover:text-primary",
);
const current = cn(
  "inline-flex shrink-0 items-center justify-center rounded-md px-8 font-sans text-caption-bold tabular-nums",
  colours.current.bg,
  colours.current.fg,
);

const formatNumber = (n: number) => n.toLocaleString("en-US");

/**
 * The page numbers to show: first, last, the current page and siblingCount pages each side,
 * with "ellipsis" for each gap. Never more than 2 x siblingCount + 5 slots, and the count of
 * slots stays the same as the current page moves, so the bar does not jump.
 */
export function paginationRange(page: number, pageCount: number, siblingCount = 1): (number | "ellipsis")[] {
  const slots = siblingCount * 2 + 5;
  const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
  if (pageCount <= slots) return range(1, pageCount);
  const left = Math.max(page - siblingCount, 1);
  const right = Math.min(page + siblingCount, pageCount);
  const leftGap = left > 3;
  const rightGap = right < pageCount - 2;
  const edge = 3 + siblingCount * 2;
  if (!leftGap && rightGap) return [...range(1, edge), "ellipsis", pageCount];
  if (leftGap && !rightGap) return [1, "ellipsis", ...range(pageCount - edge + 1, pageCount)];
  return [1, "ellipsis", ...range(left, right), "ellipsis", pageCount];
}

/* ---- Pagination -------------------------------------------------------------------------------- */

export type PaginationProps = Omit<React.HTMLAttributes<HTMLElement>, "children" | "onChange"> & {
  /** The current page, 1-based. */
  page: number;
  /** How many pages there are (at least 1). */
  pageCount: number;
  /** The URL of a page: every page is a real link ("/claims?page=3"). The default and preferred way. */
  getHref?: (page: number) => string;
  /** Called with the page chosen. Alone: the pages are buttons, for lists not addressed by URL. With getHref: runs on click as well (client-side routing). */
  onPageChange?: (page: number) => void;
  /** Pages shown each side of the current one. First and last are always shown. */
  siblingCount?: number;
  /** sm 36 or md 40: the height of the controls around it (the table toolbar). */
  size?: PaginationSize;
  /** auto: numbers from 640 up, "Page 3 of 10" below. full: always numbers. compact: always "Page 3 of 10". */
  layout?: PaginationLayout;
  /** The nav's accessible name, naming the list: "Claims pages". */
  label?: string;
  /** Translated words; any left out stay English. */
  text?: Partial<PaginationText>;
};

/** Previous, the page numbers with an ellipsis for gaps, Next: a nav landmark around a list. */
export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { page: pageProp, pageCount: countProp, getHref, onPageChange, siblingCount = 1, size = "md", layout = "auto", label = "Pagination", text: textProp, className, ...props },
  ref,
) {
  const text = { ...defaultPaginationText, ...textProp };
  const pageCount = Math.max(1, Math.floor(countProp));
  const page = Math.min(Math.max(1, Math.floor(pageProp)), pageCount);

  if (process.env.NODE_ENV !== "production" && !getHref && !onPageChange) console.warn("Pagination: pass getHref (pages as links) or onPageChange (pages as buttons).");

  const go = (target: number) => (event: React.MouseEvent) => {
    if (!onPageChange) return;
    if (getHref) event.preventDefault();
    onPageChange(target);
  };

  /** Previous or Next: a Button outline; disabled at the bounds (not a link). */
  const step = (direction: "previous" | "next") => {
    const target = direction === "previous" ? page - 1 : page + 1;
    const disabled = target < 1 || target > pageCount;
    const iconProps = direction === "previous" ? { leadingIcon: "arrow-left" as const } : { trailingIcon: "arrow-right" as const };
    const word = direction === "previous" ? text.previous : text.next;
    if (getHref && !disabled) {
      return (
        <Button asChild variant="outline" size={size} {...iconProps} data-part={direction}>
          <a href={getHref(target)} rel={direction === "previous" ? "prev" : "next"} onClick={go(target)}>
            {word}
          </a>
        </Button>
      );
    }
    return (
      <Button variant="outline" size={size} {...iconProps} disabled={disabled} data-part={direction} onClick={disabled ? undefined : go(target)}>
        {word}
      </Button>
    );
  };

  /* The number is drawn; screen readers hear "Page 3" (the translated words) in its place. */
  const pageLabel = (n: number) => (
    <>
      <span className="sr-only">{text.page(n)}</span>
      <span aria-hidden="true">{formatNumber(n)}</span>
    </>
  );

  const pageItem = (n: number) => {
    if (n === page) {
      return (
        <span aria-current="page" data-part="page" data-current="" className={cn(current, sizes[size])}>
          {pageLabel(n)}
        </span>
      );
    }
    if (getHref) {
      return (
        <a href={getHref(n)} data-part="page" className={cn(item, sizes[size])} onClick={go(n)}>
          {pageLabel(n)}
        </a>
      );
    }
    return (
      <button type="button" data-part="page" className={cn(item, sizes[size])} onClick={go(n)}>
        {pageLabel(n)}
      </button>
    );
  };

  const numbers = (
    <ul data-layout="full" className={cn("min-w-0 flex-1 items-center gap-16", layout === "auto" ? "hidden sm:flex" : layout === "full" ? "flex" : "hidden")}>
      <li className="flex flex-1 justify-start">{step("previous")}</li>
      <li>
        <ul className="flex items-center justify-center gap-4">
          {paginationRange(page, pageCount, siblingCount).map((slot, i) => (
            <li key={slot === "ellipsis" ? `gap-${i}` : slot}>
              {slot === "ellipsis" ? (
                <span aria-hidden="true" data-part="ellipsis" className={cn("inline-flex items-center justify-center text-caption-medium", colours.ellipsis.fg, sizes[size])}>
                  …
                </span>
              ) : (
                pageItem(slot)
              )}
            </li>
          ))}
        </ul>
      </li>
      <li className="flex flex-1 justify-end">{step("next")}</li>
    </ul>
  );

  const compact = (
    // One line on a phone: the position's basis is 0, so Previous and Next decide when the row wraps and
    // the position takes the space between them (its words wrap there first). Only buttons whose words
    // are too long for the row together go to two lines.
    <ul data-layout="compact" className={cn("min-w-0 flex-1 flex-wrap items-center justify-between gap-x-8 gap-y-8", layout === "auto" ? "flex sm:hidden" : layout === "compact" ? "flex" : "hidden")}>
      <li>{step("previous")}</li>
      <li data-part="position" className={cn("min-w-0 flex-1 basis-0 text-center text-caption-medium tabular-nums", colours.text.fg)}>
        {text.pageOf(page, pageCount)}
      </li>
      <li>{step("next")}</li>
    </ul>
  );

  return (
    <nav ref={ref} aria-label={label} data-rssb="pagination" data-size={size} data-layout={layout} className={cn("flex min-w-0 font-sans", className)} {...props}>
      {numbers}
      {compact}
    </nav>
  );
});

/* ---- PaginationSummary ------------------------------------------------------------------------- */

export type PaginationSummaryProps = Omit<React.HTMLAttributes<HTMLParagraphElement>, "children"> & {
  /** The current page, 1-based. */
  page: number;
  /** Rows on a page. */
  pageSize: number;
  /** Rows in the whole list. */
  total: number;
  /** Translated words; any left out stay English. */
  text?: Partial<PaginationText>;
};

/** "1–10 of 248": the rows on screen and the total, in caption-regular text-secondary. Announced politely when it changes. */
export const PaginationSummary = React.forwardRef<HTMLParagraphElement, PaginationSummaryProps>(function PaginationSummary(
  { page, pageSize, total, text: textProp, className, ...props },
  ref,
) {
  const text = { ...defaultPaginationText, ...textProp };
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <p ref={ref} aria-live="polite" data-rssb="pagination-summary" className={cn("text-caption-regular tabular-nums", colours.text.fg, className)} {...props}>
      {text.range(formatNumber(from), formatNumber(to), formatNumber(total))}
    </p>
  );
});

/* ---- PaginationPageSize ------------------------------------------------------------------------ */

export type PaginationPageSizeProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onChange" | "defaultValue"> & {
  /** Rows on a page now. */
  value: number;
  /** Called with the new number of rows. Go back to page 1 when it changes. */
  onValueChange: (value: number) => void;
  /** The choices, smallest first. */
  options?: number[];
  /** sm 36 or md 40, the same as the Pagination beside it. */
  size?: PaginationSize;
  /** Translated words; any left out stay English. */
  text?: Partial<PaginationText>;
};

/** "Rows per page" and an outline Button showing the number, opening a menu of the choices (menuitemradio). */
export const PaginationPageSize = React.forwardRef<HTMLDivElement, PaginationPageSizeProps>(function PaginationPageSize(
  { value, onValueChange, options = [10, 25, 50], size = "md", text: textProp, className, ...props },
  ref,
) {
  const text = { ...defaultPaginationText, ...textProp };
  const id = React.useId().replace(/:/g, "");
  const labelId = `${id}-label`;
  const buttonId = `${id}-button`;
  return (
    <div ref={ref} data-rssb="pagination-page-size" className={cn("inline-flex items-center gap-8", className)} {...props}>
      <span id={labelId} className={cn("text-caption-regular", colours.text.fg)}>
        {text.rowsPerPage}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button id={buttonId} variant="outline" size={size} trailingIcon="chevron-down" aria-labelledby={`${labelId} ${buttonId}`} className="tabular-nums">
            {formatNumber(value)}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="top">
          <DropdownMenuRadioGroup value={String(value)} onValueChange={(v) => onValueChange(Number(v))}>
            <DropdownMenuLabel>{text.rowsPerPage}</DropdownMenuLabel>
            {options.map((n) => (
              <DropdownMenuRadioItem key={n} value={String(n)}>
                {formatNumber(n)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
});

/* ---- PaginationLoadMore ------------------------------------------------------------------------ */

export type PaginationLoadMoreProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Items on screen now. */
  shown: number;
  /** Items in the whole list. */
  total: number;
  /** Fetches and appends the next items. Keep focus on the Button; move it to the first new item only when the list is read item by item. */
  onLoadMore: () => void;
  /** While the next items load: the Button shows its spinner, is busy and ignores presses. */
  loading?: boolean;
  /** sm 36 or md 40 (default), the Button's height. */
  size?: PaginationSize;
  /** Translated words; any left out stay English. */
  text?: Partial<PaginationText>;
};

/** "Showing 20 of 248" over a "Load more" Button, centred under a list. The Button goes once everything is shown. */
export const PaginationLoadMore = React.forwardRef<HTMLDivElement, PaginationLoadMoreProps>(function PaginationLoadMore(
  { shown, total, onLoadMore, loading = false, size = "md", text: textProp, className, ...props },
  ref,
) {
  const text = { ...defaultPaginationText, ...textProp };
  const count = Math.min(Math.max(0, shown), Math.max(0, total));
  const more = count < total;
  return (
    <div ref={ref} data-rssb="pagination-load-more" data-complete={more ? undefined : ""} className={cn("flex min-w-0 flex-col items-center gap-12 font-sans", className)} {...props}>
      <p aria-live="polite" data-part="count" className={cn("m-0 text-center text-caption-regular tabular-nums", colours.text.fg)}>
        {more ? text.shownOf(formatNumber(count), formatNumber(total)) : text.shownAll(formatNumber(total))}
      </p>
      {more ? (
        <Button variant="outline" size={size} loading={loading} onClick={loading ? undefined : onLoadMore} data-part="load-more">
          {text.loadMore}
        </Button>
      ) : null}
    </div>
  );
});
