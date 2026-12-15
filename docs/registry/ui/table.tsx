"use client";

/**
 * RSSB Table and its parts.
 *
 * Rows of records people compare and act on: claims, contributions, members, health facilities. A
 * native HTML table (<table>, <caption>, <th scope="col">), not a data grid: Tab moves through the
 * links, checkboxes and buttons in the cells; the rows themselves are not focusable.
 *
 * Table draws the frame (border-default, radius-xl, bg-surface, no shadow: a page-level card) with an optional toolbar above the
 * rows and a footer under them (the summary, rows per page and Pagination). The rows scroll
 * sideways inside a focusable region named by the caption, so a wide table never widens the page.
 * responsive="stack" turns each row into a card of label / value pairs below the md breakpoint
 * (768) instead, with the row actions on the card's last line: for any list whose columns do not fit
 * a phone. Sideways scroll is for a wide data grid people compare across columns.
 *
 * Parts: TableCaption, TableHeader, TableBody, TableFooter (totals), TableRow, TableHead (sortable
 * with sort and onSortChange), TableCell, TableRowActions (the more menu of a row, and the same menu
 * on a right-click of the row with contextMenu), TableSelectAll and TableSelectRow (the selection
 * Checkboxes), TableExpandButton and TableExpandedRow (a detail panel under a row), TableNoValue
 * ("—"), TableLoading (Skeleton rows) and TableEmpty (one row spanning every column, for an
 * EmptyState).
 *
 * State helpers: useTableSort (sorted rows and the sort props of each sortable TableHead) and
 * useTableSelection (the selected keys, select-all, Shift-click ranges; its count and clear go
 * straight into TableToolbar's selectedCount and onClearSelection). A sorted column is announced
 * from the table's own status region ("Sorted by Amount (RWF), descending").
 *
 * Anatomy (Untitled UI's table and AlignUI's data table, measured; RSSB densities): crisp and dense.
 * The header row has no fill: caption-medium text-secondary labels over a border-default hairline,
 * 48 tall (44 in compact); body rows divided by border-default hairlines (the last row has none),
 * cell text caption-regular text-primary, bg-subtle across the whole row on hover; comfortable rows
 * at least 56 (cells 16 / 8 padding), compact rows at least 44 (12 / 4). Amounts, counts and dates
 * compared down a column align to the end, with their header, in tabular figures. The first and
 * last cells of a row sit space-24 from the frame's outer edge (the edge included, as a Card); the
 * toolbar has space-24 all round and the footer space-24 across and space-16 down, so the toolbar's
 * title, the first column and the footer's count share one start line, and a table card beside a
 * Card lines up with it. Staff queues and logs use compact density; member and employer lists the default, comfortable.
 *
 * Needs: button.tsx, checkbox.tsx, dropdown-menu.tsx,
 * icon.tsx, icon-data.ts, skeleton.tsx and spinner.tsx beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuContextTrigger, DropdownMenuTrigger } from "./dropdown-menu";
import { Icon } from "./icon";
import { Skeleton } from "./skeleton";

/** comfortable (default): rows at least 56, for member screens and most lists. compact: rows at least 44, for dense officer back-office tables with sm controls. */
export type TableDensity = "comfortable" | "compact";
/** scroll (default): below the md breakpoint the table keeps its columns and scrolls sideways inside its region; only for a wide data grid people compare across columns. stack: below md each row becomes a card of label / value pairs, the row actions on its last line; for any list whose columns do not fit a phone, staff queues and logs included. */
export type TableResponsive = "scroll" | "stack";
/** start (default) for words; end for amounts, counts and dates compared down a column (tabular figures). */
export type TableAlign = "start" | "end";
/** The sort of a sortable column: "ascending", "descending", or "none" (sortable, not sorted now). */
export type TableSort = "ascending" | "descending" | "none";

/** The words the Table parts print, from the product's translation files. */
export type TableText = {
  /** The accessible name of a row's more Button: "More actions for claim CLM-0142". */
  moreActions: (row: string) => string;
  /** The accessible name of a row's expand Button: "Show details of claim CLM-0142". */
  showDetails: (row: string) => string;
  /** What a screen reader hears for an empty cell: "None". */
  none: string;
  /** The accessible name of a row's Checkbox: "Select claim CLM-0142". */
  selectRow: (row: string) => string;
  /** The accessible name of the header Checkbox: "Select all claims". */
  selectAll: (rows: string) => string;
  /** Announced after a sort: "Sorted by Amount (RWF), descending". */
  sortedBy: (column: string, direction: "ascending" | "descending") => string;
};

/** The English words. Pass a Partial<TableText> in text to translate. */
export const defaultTableText: TableText = {
  moreActions: (row) => `More actions for ${row}`,
  showDetails: (row) => `Show details of ${row}`,
  none: "None",
  selectRow: (row) => `Select ${row}`,
  selectAll: (rows) => `Select all ${rows}`,
  sortedBy: (column, direction) => `Sorted by ${column}, ${direction}`,
};

/**
 * Colour tokens per part and state, read by npm run check:contrast and npm run specs.
 *   frame      the table's surface and its outline (decorative edge)
 *   header     the header row: fill (bg-surface: no band, so a sticky header still covers the rows) and label
 *   cell       a body cell at rest and when its row is hovered
 *   secondary  a second line in a cell (National ID under a name), at rest and on hover
 *   selected   a selected row (its checkbox is ticked): fill and text
 */
const colours = {
  frame: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  header: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
  cell: {
    bg: "bg-surface",
    fg: "text-primary",
    bgHover: "bg-subtle",
    fgHover: "text-primary",
  },
  secondary: {
    bg: "bg-surface",
    fg: "text-muted",
    bgHover: "bg-subtle",
    fgHover: "text-muted",
  },
  selected: {
    bg: "bg-primary-subtle",
    fg: "text-primary",
  },
};

/* The sort icon: icon-default while the column is not sorted (icon-strong on hover), icon-strong on the sorted column. Icon tokens, held to 3:1 by their own usage notes. */
const sortIcon = { idle: "text-icon-default group-hover/sort:text-icon-strong", sorted: "text-icon-strong" };

/* Cell box per density: the row height (a minimum: rows grow when text wraps) and the padding. The
   first and last cells of a row sit space-24 from the frame's outer edge (the 1px edge included, as
   a Card's padding), so the first column's text lines up with the toolbar's title and the footer's
   count, and with the content of a Card beside the table. */
const density: Record<TableDensity, { cell: string; check: string }> = {
  comfortable: { cell: "h-table-row-comfortable-height px-16 py-8 first:ps-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))] last:pe-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))]", check: "" },
  compact: { cell: "h-table-row-compact-height px-12 py-4 first:ps-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))] last:pe-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))]", check: "has-[[data-rssb=checkbox]]:py-2" },
};

/* The same boxes behind md: in a stacked table they apply from 768 up only. */
const densityMd: Record<TableDensity, { cell: string; check: string }> = {
  comfortable: { cell: "md:h-table-row-comfortable-height md:px-16 md:py-8 md:first:ps-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))] md:last:pe-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))]", check: "" },
  compact: { cell: "md:h-table-row-compact-height md:px-12 md:py-4 md:first:ps-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))] md:last:pe-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))]", check: "md:has-[[data-rssb=checkbox]]:py-2" },
};

/* The header cells: the same padding, 48 tall in comfortable (control-lg-height; RSSB-GAP: token ·
   table-header-height), as tall as the rows in compact. */
const densityHead: Record<TableDensity, string> = {
  comfortable: "h-control-lg-height px-16 py-8 has-[[data-rssb=checkbox]]:py-0 first:ps-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))] last:pe-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))]",
  compact: "h-table-row-compact-height px-12 py-4 first:ps-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))] last:pe-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))]",
};
const densityHeadMd: Record<TableDensity, string> = {
  comfortable: "md:h-control-lg-height md:px-16 md:py-8 md:has-[[data-rssb=checkbox]]:py-0 md:first:ps-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))] md:last:pe-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))]",
  compact: "md:h-table-row-compact-height md:px-12 md:py-4 md:first:ps-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))] md:last:pe-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))]",
};

type TableContextValue = {
  density: TableDensity;
  stack: boolean;
  stickyHeader: boolean;
  captionId: string;
  columns: number;
  busy: boolean;
  /** The visible width of the scrolling region, so rows that span every column keep their content in view. */
  regionWidth: number | null;
  setLoading: (label: string | null) => void;
  /** Says something once from the table's status region (a new sort). */
  announce: (message: string) => void;
  text: TableText;
};

const TableContext = React.createContext<TableContextValue | null>(null);

function useTable(part: string): TableContextValue {
  const ctx = React.useContext(TableContext);
  if (!ctx) throw new Error(`${part}: put it inside a <Table>.`);
  return ctx;
}

/* ---- Table ------------------------------------------------------------------------------------- */

export type TableProps = Omit<React.TableHTMLAttributes<HTMLTableElement>, "summary"> & {
  /** comfortable (rows 56, the default: member and employer lists) or compact (rows 44: staff queues and logs). */
  density?: TableDensity;
  /** Below 768: stack turns each row into a card (any list whose columns do not fit a phone); scroll keeps the columns and scrolls sideways (a wide data grid compared across columns). */
  responsive?: TableResponsive;
  /** The header row stays in view while the rows scroll; the rows area is capped at about eight rows tall, then scrolls inside the frame. */
  stickyHeader?: boolean;
  /** Above the rows, inside the frame: the title, search, filters and actions of the list, or the selection bar while rows are selected. */
  toolbar?: React.ReactNode;
  /** Under the rows, inside the frame: PaginationSummary, PaginationPageSize and Pagination. */
  footer?: React.ReactNode;
  /** Translated words; any left out stay English. */
  text?: Partial<TableText>;
  /** TableCaption, TableHeader, TableBody and TableFooter. */
  children: React.ReactNode;
};

/** The frame, the sideways-scrolling region and the <table>. className is layout only and goes on the frame. */
export const Table = React.forwardRef<HTMLTableElement, TableProps>(function Table(
  { density: densityProp = "comfortable", responsive = "scroll", stickyHeader = false, toolbar, footer, text: textProp, className, style, children, ...props },
  ref,
) {
  const auto = React.useId().replace(/:/g, "");
  const captionId = `table-${auto}-caption`;
  const [columns, setColumns] = React.useState(1);
  const [loading, setLoadingLabel] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const tableRef = React.useRef<HTMLTableElement | null>(null);
  const regionRef = React.useRef<HTMLDivElement | null>(null);
  const [regionWidth, setRegionWidth] = React.useState<number | null>(null);

  // A row that spans every column (empty, error, details) keeps its content in the visible part of
  // a table that scrolls sideways: the content is as wide as the region and sticks to its start.
  React.useEffect(() => {
    const region = regionRef.current;
    if (!region || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setRegionWidth(region.clientWidth));
    observer.observe(region);
    return () => observer.disconnect();
  }, []);
  const stack = responsive === "stack";
  const text = React.useMemo(() => ({ ...defaultTableText, ...textProp }), [textProp]);

  const setRefs = React.useCallback(
    (node: HTMLTableElement | null) => {
      tableRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  // Count the columns (for the rows that span them all) and, in a stacked table, give every body
  // cell its column's header as data-label, which the card prints before the value.
  React.useEffect(() => {
    const table = tableRef.current;
    if (!table) return;
    const sync = () => {
      const heads = [...table.querySelectorAll<HTMLTableCellElement>(":scope > thead > tr:first-child > th")];
      setColumns(Math.max(1, heads.reduce((n, th) => n + (th.colSpan || 1), 0)));
      const labels = heads.map((th) => th.dataset.label ?? th.textContent?.trim() ?? "");
      const hidden = heads.map((th) => th.hasAttribute("data-hide-in-stack"));
      table.querySelectorAll<HTMLTableRowElement>(":scope > tbody > tr, :scope > tfoot > tr").forEach((tr) => {
        [...tr.cells].forEach((cell, i) => {
          if (cell.colSpan > 1) return;
          if (stack && labels[i] !== undefined && cell.dataset.label !== labels[i]) cell.dataset.label = labels[i];
          if (hidden[i]) cell.setAttribute("data-hide-in-stack", "");
        });
      });
    };
    sync();
    if (process.env.NODE_ENV !== "production" && !table.querySelector(":scope > caption"))
      console.warn("Table: give it a TableCaption (visuallyHidden when a heading above already names it). It names the table and its scrolling region.");
    const observer = new MutationObserver(sync);
    observer.observe(table, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [stack]);

  const ctx = React.useMemo<TableContextValue>(
    () => ({
      density: densityProp,
      stack,
      stickyHeader,
      captionId,
      columns,
      busy: loading !== null,
      regionWidth,
      setLoading: setLoadingLabel,
      announce: setAnnouncement,
      text,
    }),
    [densityProp, stack, stickyHeader, captionId, columns, loading, text, regionWidth],
  );

  return (
    <TableContext.Provider value={ctx}>
      <div
        data-rssb="table"
        data-density={densityProp}
        data-responsive={responsive}
        data-sticky-header={stickyHeader ? "" : undefined}
        className={cn("min-w-0 rounded-xl border font-sans", colours.frame.bg, colours.frame.border, className)}
        style={style}
      >
        {toolbar ? (
          <div data-part="toolbar" className={cn("flex flex-wrap items-center justify-between gap-16 border-b p-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))]", colours.frame.border)}>
            {toolbar}
          </div>
        ) : null}
        <div
          role="region"
          aria-labelledby={captionId}
          tabIndex={0}
          ref={regionRef}
          data-part="region"
          className={cn(
            // The region clips the rows to the frame's rounded corners where no toolbar or footer sits between.
            "relative scroll-p-8 overflow-x-auto focus-visible:focus-ring",
            !toolbar && "rounded-t-xl",
            !footer && "rounded-b-xl",
            stickyHeader && "max-h-[calc(var(--rssb-table-row-comfortable-height)*9)] overflow-y-auto",
          )}
        >
          <table
            ref={setRefs}
            {...props}
            className={cn(
              "w-full text-caption-regular",
              // A sticky header keeps its bottom edge only when the cells own their borders (separate, no spacing).
              stickyHeader ? "border-separate border-spacing-0" : "border-collapse",
              colours.frame.fg,
              stack && "block md:table",
            )}
          >
            {children}
          </table>
        </div>
        <p role="status" className="sr-only">
          {loading ?? announcement}
        </p>
        {footer ? (
          <div data-part="footer" className={cn("flex flex-wrap items-center justify-between gap-x-16 gap-y-12 border-t px-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))] py-16", colours.frame.border)}>
            {footer}
          </div>
        ) : null}
      </div>
    </TableContext.Provider>
  );
});

/* ---- Caption ----------------------------------------------------------------------------------- */

export type TableCaptionProps = React.HTMLAttributes<HTMLTableCaptionElement> & {
  /** Read by screen readers only: a heading or the toolbar title above already names the table. */
  visuallyHidden?: boolean;
};

/** The table's name ("Claims submitted in November"). It also names the scrolling region. Visible: content-bold, start-aligned, above the header row. */
export const TableCaption = React.forwardRef<HTMLTableCaptionElement, TableCaptionProps>(function TableCaption({ visuallyHidden = false, className, ...props }, ref) {
  const ctx = useTable("TableCaption");
  return (
    <caption
      ref={ref}
      id={ctx.captionId}
      {...props}
      className={cn(visuallyHidden ? "sr-only" : "caption-top px-16 pb-12 pt-16 text-start text-content-bold text-primary", className)}
    />
  );
});

/* ---- Sections ---------------------------------------------------------------------------------- */

export type TableHeaderProps = React.HTMLAttributes<HTMLTableSectionElement>;

/** The header row group (<thead>). In a stacked table below 768 it is read by screen readers only. */
export const TableHeader = React.forwardRef<HTMLTableSectionElement, TableHeaderProps>(function TableHeader({ className, ...props }, ref) {
  const ctx = useTable("TableHeader");
  return <thead ref={ref} {...props} className={cn(ctx.stack && "block md:table-header-group", className)} />;
});

export type TableBodyProps = React.HTMLAttributes<HTMLTableSectionElement>;

/** The rows (<tbody>). aria-busy while TableLoading is in it. */
export const TableBody = React.forwardRef<HTMLTableSectionElement, TableBodyProps>(function TableBody({ className, ...props }, ref) {
  const ctx = useTable("TableBody");
  return <tbody ref={ref} aria-busy={ctx.busy || undefined} {...props} className={cn(ctx.stack && "grid gap-12 p-12 md:table-row-group md:p-0", className)} />;
});

export type TableFooterProps = React.HTMLAttributes<HTMLTableSectionElement>;

/** A totals row (<tfoot>): caption-bold on bg-subtle. Not the footer bar with the pagination (Table footer). */
export const TableFooter = React.forwardRef<HTMLTableSectionElement, TableFooterProps>(function TableFooter({ className, ...props }, ref) {
  const ctx = useTable("TableFooter");
  return (
    <tfoot
      ref={ref}
      {...props}
      data-part="totals"
      className={cn("text-caption-bold bg-subtle", ctx.stack && "block p-12 pt-0 md:table-footer-group md:p-0", className)}
    />
  );
});

/* ---- Row --------------------------------------------------------------------------------------- */

export type TableRowProps = React.HTMLAttributes<HTMLTableRowElement> & {
  /** The row's checkbox is ticked: bg-primary-subtle. Always with a ticked Checkbox in the row, never colour alone. */
  selected?: boolean;
};

/** A row (<tr>). Body rows show bg-subtle on hover; a selected row bg-primary-subtle. */
export const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(function TableRow({ selected = false, className, ...props }, ref) {
  const ctx = useTable("TableRow");
  return (
    <tr
      ref={ref}
      data-selected={selected ? "" : undefined}
      {...props}
      className={cn(
        "transition-colors duration-fast ease-standard motion-reduce:transition-none",
        selected ? colours.selected.bg : "[tbody>&]:hover:bg-subtle [tbody>&]:data-[context-menu-open]:bg-subtle",
        // The card look applies below 768 only. Variants that out-rank md: (an arbitrary selector, has-)
        // take max-md:, or they would carry on above 768 and squeeze the header into a block.
        ctx.stack &&
          "max-md:[thead>&]:block max-md:[thead>&]:border-0 max-md:[thead>&]:p-0 relative flex flex-wrap items-center gap-x-12 rounded-md border border-default p-12 max-md:[&>[data-hide-in-stack]]:hidden md:table-row md:rounded-none md:border-0 md:p-0",
        ctx.stack && !selected && "bg-surface",
        className,
      )}
    />
  );
});

/* ---- Head -------------------------------------------------------------------------------------- */

export type TableHeadProps = Omit<React.ThHTMLAttributes<HTMLTableCellElement>, "align"> & {
  /** "end" for amounts, counts and compared dates: the label lines up with the numbers under it. */
  align?: TableAlign;
  /** Makes the column sortable: the label becomes a button with a sort icon. "none" = sortable, not sorted now. */
  sort?: TableSort;
  /** Called when the sort button is pressed. Sort, then announce "Sorted by amount, descending" in a status region. */
  onSortChange?: () => void;
  /** In a stacked table (below 768), leave this column out of the cards. */
  hideInStack?: boolean;
  /** An InfoTip after the heading (what the column's figure means), outside the sort button. */
  info?: React.ReactNode;
};

/** A column header (<th scope="col">): caption-medium text-secondary over a border-default hairline, no fill band, 48 tall; sentence case, the unit in the label ("Amount (RWF)"). align="end" for a numeric column, as its cells. */
export const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(function TableHead(
  { align = "start", sort, onSortChange, hideInStack = false, scope = "col", info, className, children, ...props },
  ref,
) {
  const ctx = useTable("TableHead");
  const sorted = sort === "ascending" || sort === "descending";
  const d = ctx.stack ? densityMd[ctx.density] : density[ctx.density];
  // After the sort button is pressed, say the new sort once from the table's status region.
  const pressed = React.useRef(false);
  const own = React.useRef<HTMLTableCellElement | null>(null);
  const { announce, text } = ctx;
  React.useEffect(() => {
    if (!pressed.current || !sorted) return;
    pressed.current = false;
    const column = own.current?.dataset.label ?? own.current?.textContent?.trim() ?? "";
    announce(text.sortedBy(column, sort));
  }, [sort, sorted, announce, text]);
  const setRefs = React.useCallback(
    (node: HTMLTableCellElement | null) => {
      own.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  return (
    <th
      ref={setRefs}
      scope={scope}
      aria-sort={sorted ? sort : undefined}
      data-align={align}
      data-hide-in-stack={hideInStack ? "" : undefined}
      {...props}
      className={cn(
        "whitespace-nowrap border-b align-middle text-caption-medium has-[[data-rssb=checkbox]]:w-0",
        colours.header.bg,
        colours.header.fg,
        colours.frame.border,
        ctx.stack ? densityHeadMd[ctx.density] : densityHead[ctx.density],
        d.check,
        align === "end" ? "text-end" : "text-start",
        ctx.stickyHeader && "sticky top-0 z-sticky",
        // Stacked below 768: the header row is read by screen readers only, except a select-all Checkbox, which stays visible and focusable.
        ctx.stack && "sr-only bg-transparent max-md:has-[[data-rssb=checkbox]]:not-sr-only max-md:has-[[data-rssb=checkbox]]:block max-md:has-[[data-rssb=checkbox]]:px-12 max-md:has-[[data-rssb=checkbox]]:pt-12 md:not-sr-only md:table-cell md:bg-surface",
        className,
      )}
    >
      {sort !== undefined ? (
        <button
          type="button"
          data-part="sort"
          onClick={() => {
            pressed.current = true;
            onSortChange?.();
          }}
          className={cn(
            "group/sort -mx-4 inline-flex items-center gap-4 rounded-sm px-4 text-caption-medium hover:text-primary focus-visible:focus-ring",
            align === "end" && "flex-row-reverse",
          )}
        >
          <span>{children}</span>
          <span aria-hidden="true" className={cn("inline-flex", sorted ? sortIcon.sorted : sortIcon.idle)}>
            <Icon name={sort === "ascending" ? "arrow-up" : sort === "descending" ? "arrow-down" : "sort"} size={16} />
          </span>
        </button>
      ) : (
        children
      )}
      {info ? <span className="ms-4 inline-flex align-middle">{info}</span> : null}
    </th>
  );
});

/* ---- Cell -------------------------------------------------------------------------------------- */

export type TableCellProps = Omit<React.TdHTMLAttributes<HTMLTableCellElement>, "align"> & {
  /** "end" for amounts and counts: right-aligned with tabular figures. */
  align?: TableAlign;
  /** The record's own cell (its reference or name, usually a link): the title of the card in a stacked table. */
  primary?: boolean;
};

/** A body cell (<td>): caption-regular text-primary, one fact per cell. Cells with a Checkbox or TableRowActions shrink to their content. */
export const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell({ align = "start", primary = false, className, ...props }, ref) {
  const ctx = useTable("TableCell");
  const d = ctx.stack ? densityMd[ctx.density] : density[ctx.density];
  const table = cn(
    "whitespace-nowrap border-b align-middle has-[[data-rssb=checkbox]]:w-0 has-[[data-rssb=table-row-actions]]:w-0 has-[[data-part=expand]]:w-0 has-[[data-part=expand]]:pe-0",
    "[tbody>tr:last-child>&]:border-b-0",
    colours.frame.border,
    align === "end" && "tabular-nums",
  );
  if (!ctx.stack) {
    return <td ref={ref} data-align={align} {...props} className={cn(table, d.cell, d.check, align === "end" ? "text-end" : "text-start", className)} />;
  }
  return (
    <td
      ref={ref}
      data-align={align}
      data-primary={primary ? "" : undefined}
      {...props}
      className={cn(
        // Below 768: a label / value line of the card; the label is the column's header (data-label).
        "flex basis-full items-start justify-between gap-16 py-4 text-end",
        "before:shrink-0 before:text-start before:text-caption-medium before:text-secondary before:content-[attr(data-label)]",
        // (has- and [&…] variants out-rank md:, so they take max-md: and stop at 768.)
        "max-md:has-[[data-rssb=checkbox]]:basis-auto max-md:has-[[data-rssb=checkbox]]:py-0 max-md:has-[[data-rssb=checkbox]]:before:content-none max-md:has-[[data-part=expand]]:basis-auto max-md:has-[[data-part=expand]]:py-0 max-md:has-[[data-part=expand]]:before:content-none",
        // The row actions take their own line at the end of the card, from its start, so a wide
        // labelled Button ("View changes", "Resend") never runs over the title or the values. The
        // line keeps the label lines' py-4 above it (the same gap as between them), none below.
        "max-md:has-[[data-rssb=table-row-actions]]:order-last max-md:has-[[data-rssb=table-row-actions]]:justify-start max-md:has-[[data-rssb=table-row-actions]]:pb-0 max-md:has-[[data-rssb=table-row-actions]]:before:content-none",
        "max-md:[&[colspan]]:basis-full max-md:[&[colspan]]:justify-center max-md:[&[colspan]]:before:content-none",
        // An empty cell (an action only some rows have) prints no label line in the card.
        "max-md:empty:hidden",
        primary && "min-w-0 flex-1 basis-0 justify-start text-start text-content-bold before:content-none md:text-caption-regular",
        // From 768: a table cell.
        "md:table-cell md:basis-auto md:before:content-none",
        "md:whitespace-nowrap md:border-b md:align-middle md:has-[[data-rssb=checkbox]]:w-0 md:has-[[data-rssb=table-row-actions]]:w-0 md:has-[[data-part=expand]]:w-0 md:[tbody>tr:last-child>&]:border-b-0",
        colours.frame.border,
        align === "end" && "tabular-nums",
        d.cell,
        d.check,
        align === "end" ? "md:text-end" : "md:text-start",
        "md:has-[[data-part=expand]]:pe-0",
        className,
      )}
    />
  );
});

/* ---- Empty value ------------------------------------------------------------------------------- */

export type TableNoValueProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "children">;

/** An empty cell: "—" in text-muted, read as "None". */
export const TableNoValue = React.forwardRef<HTMLSpanElement, TableNoValueProps>(function TableNoValue({ className, ...props }, ref) {
  const ctx = useTable("TableNoValue");
  return (
    <span ref={ref} data-part="no-value" {...props} className={cn(colours.secondary.fg, className)}>
      <span aria-hidden="true">—</span>
      <span className="sr-only">{ctx.text.none}</span>
    </span>
  );
});

/* ---- Row actions ------------------------------------------------------------------------------- */

export type TableRowActionsProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "contextMenu"> & {
  /** The row's name, put in the more Button's name: "claim CLM-0142" → "More actions for claim CLM-0142". */
  label: string;
  /** At most one visible labelled Button (ghost, sm), before the more Button: "View", "Pay". */
  primaryAction?: React.ReactNode;
  /** DropdownMenuItem elements for the menu; a delete item goes last, after a separator, and opens a confirmation. Leave out for a row with only primaryAction. */
  children?: React.ReactNode;
  /** Turns the more Button off, for example while rows are selected and the bulk actions apply. The right-click menu turns off with it. */
  disabled?: boolean;
  /** A right-click anywhere on the row (or Shift+F10 / the menu key inside it) opens the same menu at the pointer. For officer tables people work through all day; the more Button stays, as the way on touch and keyboard. A right-click on a link or selected text keeps the browser's menu. */
  contextMenu?: boolean;
};

/** The actions at the end of a row: an optional labelled ghost Button, then a ghost more Button opening a Dropdown menu of the rest; with contextMenu, the same menu on a right-click of the row. */
export const TableRowActions = React.forwardRef<HTMLDivElement, TableRowActionsProps>(function TableRowActions(
  { label, primaryAction, children, disabled = false, contextMenu = false, className, ...props },
  ref,
) {
  const ctx = useTable("TableRowActions");
  // The row the right-click listens on: the <tr> around these actions, found as they mount.
  const row = React.useRef<HTMLElement | null>(null);
  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      row.current = node?.closest("tr") ?? null;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  return (
    <div
      ref={setRefs}
      data-rssb="table-row-actions"
      data-context-menu={contextMenu ? "" : undefined}
      {...props}
      className={cn(
        "flex items-center justify-end gap-4",
        // In a stacked card (below 768) the actions start the card's last line, and their Buttons are
        // full touch targets: at least control-md-height (40) square, control-lg-height (48) under a
        // coarse pointer, as a DropdownMenu item. A labelled first Button is pulled back by its own
        // inline padding (button-sm-padding-x), so its label lines up with the values above; its
        // hit area stays whole. The more Button (the menu trigger) is not pulled back.
        ctx.stack &&
          "max-md:flex-wrap max-md:justify-start max-md:gap-8 max-md:[&>[data-rssb=button]:first-child:not([aria-haspopup])]:-ms-[var(--rssb-button-sm-padding-x)] max-md:[&_[data-rssb=button]]:min-h-control-md-height max-md:[&_[data-rssb=button]]:min-w-control-md-height max-md:[@media(pointer:coarse)]:[&_[data-rssb=button]]:min-h-control-lg-height max-md:[@media(pointer:coarse)]:[&_[data-rssb=button]]:min-w-control-lg-height",
        className,
      )}
    >
      {primaryAction}
      {children ? (
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" size="sm" iconOnly aria-label={ctx.text.moreActions(label)} disabled={disabled}>
              <Icon name="more" />
            </Button>
          </DropdownMenuTrigger>
          {contextMenu ? <DropdownMenuContextTrigger targetRef={row} label={ctx.text.moreActions(label)} disabled={disabled} /> : null}
          <DropdownMenuContent align="end">{children}</DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
});

/* ---- Selection --------------------------------------------------------------------------------- */

/** The selection of a table: which row keys are ticked, and the actions on them. From useTableSelection. */
export type TableSelection = {
  /** The selected keys, in the order they were ticked. Rows on other pages stay selected. */
  selected: string[];
  /** How many are selected: TableToolbar's selectedCount. */
  count: number;
  /** The header Checkbox's state over the rows shown now: true, false or "indeterminate". */
  allState: boolean | "indeterminate";
  isSelected: (key: string) => boolean;
  /** Ticks or clears one row. With range (a Shift-click), every row from the last one ticked to this one takes this row's new state. */
  toggle: (key: string, options?: { range?: boolean }) => void;
  /** Ticks every row shown now, or clears them when they are all ticked. */
  toggleAll: () => void;
  /** Clears the selection: TableToolbar's onClearSelection. */
  clear: () => void;
  /** Replaces the selection. */
  setSelected: (keys: string[]) => void;
};

export type UseTableSelectionOptions = {
  /** Controlled selection. Pair with onSelectedChange. */
  selected?: string[];
  /** Uncontrolled starting selection. */
  defaultSelected?: string[];
  /** Called with the new keys on every change. */
  onSelectedChange?: (keys: string[]) => void;
};

/** Selection state for TableSelectAll, TableSelectRow, TableRow selected and TableToolbar. keys: the keys of the rows shown now, in their order (for select-all and Shift-click ranges). */
export function useTableSelection(keys: string[], options: UseTableSelectionOptions = {}): TableSelection {
  const { selected: selectedProp, defaultSelected = [], onSelectedChange } = options;
  const [own, setOwn] = React.useState<string[]>(defaultSelected);
  const selected = selectedProp ?? own;
  const anchor = React.useRef<string | null>(null);
  const set = React.useCallback(
    (next: string[]) => {
      if (selectedProp === undefined) setOwn(next);
      onSelectedChange?.(next);
    },
    [selectedProp, onSelectedChange],
  );
  const shown = keys.filter((k) => selected.includes(k)).length;
  const allState: boolean | "indeterminate" = keys.length > 0 && shown === keys.length ? true : shown > 0 ? "indeterminate" : false;
  const toggle = React.useCallback(
    (key: string, opts: { range?: boolean } = {}) => {
      const on = !selected.includes(key);
      let span = [key];
      if (opts.range && anchor.current !== null) {
        const a = keys.indexOf(anchor.current);
        const b = keys.indexOf(key);
        if (a !== -1 && b !== -1) span = keys.slice(Math.min(a, b), Math.max(a, b) + 1);
      }
      anchor.current = key;
      set(on ? [...selected, ...span.filter((k) => !selected.includes(k))] : selected.filter((k) => !span.includes(k)));
    },
    [keys, selected, set],
  );
  const toggleAll = React.useCallback(() => {
    anchor.current = null;
    set(allState === true ? selected.filter((k) => !keys.includes(k)) : [...selected, ...keys.filter((k) => !selected.includes(k))]);
  }, [allState, keys, selected, set]);
  const clear = React.useCallback(() => {
    anchor.current = null;
    set([]);
  }, [set]);
  const isSelected = React.useCallback((key: string) => selected.includes(key), [selected]);
  return { selected, count: selected.length, allState, isSelected, toggle, toggleAll, clear, setSelected: set };
}

export type TableSelectAllProps = {
  /** From useTableSelection. */
  selection: TableSelection;
  /** What the rows are, plural: "claims" → "Select all claims". */
  label: string;
  /** No rows to select (loading, empty). */
  disabled?: boolean;
};

/** The header Checkbox (sm) in the first TableHead: ticks every row shown now, clears them when all are ticked, and shows the mixed state when some are. */
export function TableSelectAll({ selection, label, disabled = false }: TableSelectAllProps) {
  const ctx = useTable("TableSelectAll");
  return <Checkbox size="sm" aria-label={ctx.text.selectAll(label)} checked={selection.allState} disabled={disabled} onCheckedChange={() => selection.toggleAll()} />;
}

export type TableSelectRowProps = {
  /** From useTableSelection. */
  selection: TableSelection;
  /** The row's key, one of the keys given to useTableSelection. */
  value: string;
  /** The row's name: "claim CLM-0142" → "Select claim CLM-0142". */
  label: string;
  /** This row cannot be selected (already processed). Say why in the row. */
  disabled?: boolean;
};

/** A row's Checkbox (sm) in its first TableCell, named for the row. Shift-click ticks or clears every row from the last one pressed. Give the TableRow selected={selection.isSelected(value)}. */
export function TableSelectRow({ selection, value, label, disabled = false }: TableSelectRowProps) {
  const ctx = useTable("TableSelectRow");
  const range = React.useRef(false);
  return (
    <Checkbox
      size="sm"
      aria-label={ctx.text.selectRow(label)}
      checked={selection.isSelected(value)}
      disabled={disabled}
      onClick={(event) => {
        range.current = event.shiftKey;
      }}
      onCheckedChange={() => {
        selection.toggle(value, { range: range.current });
        range.current = false;
      }}
    />
  );
}

/* ---- Sorting ----------------------------------------------------------------------------------- */

/** The value a column sorts by: numbers and dates by size, text in alphabetical order (numbers inside text by size: "CLM-9" before "CLM-10"). */
export type TableSortValue = string | number | Date | null | undefined;

export type UseTableSortOptions<T, C extends string> = {
  /** Per sortable column, the value of a row it sorts by. */
  columns: Record<C, (row: T) => TableSortValue>;
  /** The sort when the table first shows: the column and its direction. Leave out to keep the rows' own order until a header is pressed. */
  initial?: { column: NoInfer<C>; direction: "ascending" | "descending" };
  /** The direction a column takes on its first press: "descending" for dates and amounts where the newest or largest matters first. ascending by default. */
  firstDirection?: Partial<Record<NoInfer<C>, "ascending" | "descending">>;
  /** The locale text is compared in ("rw", "fr", "en"). */
  locale?: string;
};

export type TableSortState<T, C extends string> = {
  /** The rows in the sorted order (a new array; the input is not changed). */
  rows: T[];
  /** The sorted column and direction, or null before any sort. */
  sort: { column: C; direction: "ascending" | "descending" } | null;
  /** Spread on a sortable TableHead: <TableHead {...sortProps("amount")}>. Pressing it sorts by that column; pressing it again reverses. */
  sortProps: (column: C) => { sort: TableSort; onSortChange: () => void };
};

/** Sorted rows and the sort props of each sortable TableHead. Client-side, for the rows on screen; a server-sorted table keeps sort in its query and passes sort and onSortChange itself. */
export function useTableSort<T, C extends string>(data: T[], options: UseTableSortOptions<T, C>): TableSortState<T, C> {
  const { columns, initial, firstDirection, locale } = options;
  const [sort, setSort] = React.useState<TableSortState<T, C>["sort"]>(initial ?? null);
  const rows = React.useMemo(() => {
    if (!sort) return data;
    const value = columns[sort.column];
    const collator = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
    const key = (v: TableSortValue) => (v instanceof Date ? v.getTime() : v);
    const sorted = [...data].sort((a, b) => {
      const x = key(value(a));
      const y = key(value(b));
      // Empty values go last in both directions.
      if (x === null || x === undefined || x === "") return y === null || y === undefined || y === "" ? 0 : 1;
      if (y === null || y === undefined || y === "") return -1;
      const d = typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x), String(y));
      return sort.direction === "ascending" ? d : -d;
    });
    return sorted;
  }, [data, sort, columns, locale]);
  const sortProps = React.useCallback(
    (column: C) => ({
      sort: (sort?.column === column ? sort.direction : "none") as TableSort,
      onSortChange: () =>
        setSort((s) =>
          s?.column === column
            ? { column, direction: s.direction === "ascending" ? "descending" : "ascending" }
            : { column, direction: firstDirection?.[column] ?? "ascending" },
        ),
    }),
    [sort, firstDirection],
  );
  return { rows, sort, sortProps };
}

/** The content of a cell that spans every column: as wide as the visible region and stuck to its start, so it stays in view while the rows scroll sideways. */
function Spanning({ children, inset }: { children: React.ReactNode; inset: string }) {
  const ctx = useTable("Table");
  const style = !ctx.stack && ctx.regionWidth ? { width: ctx.regionWidth } : undefined;
  return (
    <div data-part="spanning" className={cn("sticky start-0", inset)} style={style}>
      {children}
    </div>
  );
}

/* ---- Expandable rows --------------------------------------------------------------------------- */

export type TableExpandButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type"> & {
  /** The row's name: "claim CLM-0142" → "Show details of claim CLM-0142". */
  label: string;
  /** The detail row is open. */
  expanded: boolean;
  /** The id of the TableExpandedRow it opens. */
  controls: string;
};

/** The chevron Button in a row's first cell that opens its detail row: ghost, sm, aria-expanded and aria-controls; the chevron turns when open. */
export const TableExpandButton = React.forwardRef<HTMLButtonElement, TableExpandButtonProps>(function TableExpandButton(
  { label, expanded, controls, className, ...props },
  ref,
) {
  const ctx = useTable("TableExpandButton");
  return (
    <Button
      ref={ref}
      variant="ghost"
      size="sm"
      iconOnly
      aria-label={ctx.text.showDetails(label)}
      aria-expanded={expanded}
      aria-controls={controls}
      data-part="expand"
      className={cn("[&_svg]:transition-transform [&_svg]:duration-fast motion-reduce:[&_svg]:transition-none", expanded && "[&_svg]:rotate-90", className)}
      {...props}
    >
      <Icon name="chevron-right" />
    </Button>
  );
});

export type TableExpandedRowProps = React.HTMLAttributes<HTMLTableRowElement> & {
  /** The id TableExpandButton's controls names. */
  id: string;
  /** Shown when true; left out of the page (hidden) when false. */
  expanded: boolean;
  /** The detail: a short description list, a timeline or the documents of the record. */
  children: React.ReactNode;
};

/** The detail panel under a row: one cell spanning every column, bg-subtle, padded 16 / 24. */
export const TableExpandedRow = React.forwardRef<HTMLTableRowElement, TableExpandedRowProps>(function TableExpandedRow({ id, expanded, className, children, ...props }, ref) {
  const ctx = useTable("TableExpandedRow");
  return (
    <tr ref={ref} id={id} hidden={!expanded} data-part="expanded-row" {...props} className={cn("bg-subtle", ctx.stack && "block rounded-md md:table-row", className)}>
      <td colSpan={ctx.columns} className={cn("border-b p-0 align-top", colours.frame.border, ctx.stack && "block md:table-cell")}>
        <Spanning inset="px-24 py-16">{children}</Spanning>
      </td>
    </tr>
  );
});

/* ---- Loading ----------------------------------------------------------------------------------- */

export type TableLoadingProps = {
  /** What is loading, read once by screen readers: "Loading claims". */
  label: string;
  /** How many Skeleton rows; 5 by default, or the page size when it is known. */
  rows?: number;
};

/** Skeleton rows at the row height while the data loads: aria-hidden, the body aria-busy, the label in the table's status region. Put it inside TableBody in place of the rows. */
export function TableLoading({ label, rows = 5 }: TableLoadingProps) {
  const ctx = useTable("TableLoading");
  const { setLoading } = ctx;
  React.useEffect(() => {
    setLoading(label);
    return () => setLoading(null);
  }, [label, setLoading]);
  const d = ctx.stack ? densityMd[ctx.density] : density[ctx.density];
  const widths = ["w-2/3", "w-1/2", "w-3/4", "w-1/3"];
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <tr key={r} aria-hidden="true" data-part="loading-row" className={cn(ctx.stack && "block rounded-md border border-default p-12 md:table-row md:border-0 md:p-0")}>
          {Array.from({ length: ctx.columns }, (_, c) => (
            <td key={c} className={cn("border-b align-middle [tbody>tr:last-child>&]:border-b-0", colours.frame.border, d.cell, ctx.stack && "block py-4 md:table-cell")}>
              <Skeleton shape="text" textStyle="caption-regular" className={widths[(r + c) % widths.length]} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

/* ---- Empty, no results, error ------------------------------------------------------------------ */

export type TableEmptyProps = Omit<React.HTMLAttributes<HTMLTableRowElement>, "children"> & {
  /** One EmptyState at size sm: variant "empty", "no-results" or "error" (with Try again). */
  children: React.ReactNode;
};

/** One row whose cell spans every column, holding an EmptyState at size sm. The header stays, so the columns are still understood. */
export const TableEmpty = React.forwardRef<HTMLTableRowElement, TableEmptyProps>(function TableEmpty({ className, children, ...props }, ref) {
  const ctx = useTable("TableEmpty");
  return (
    <tr ref={ref} data-part="empty-row" {...props} className={cn(ctx.stack && "block md:table-row", className)}>
      <td colSpan={ctx.columns} className={cn("p-0", ctx.stack && "block md:table-cell")}>
        <Spanning inset="px-16">{children}</Spanning>
      </td>
    </tr>
  );
});
