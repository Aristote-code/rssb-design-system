"use client";

/**
 * RSSB TableToolbar: the row above a Table's rows (Table's toolbar slot): the table's title and
 * count, a SearchField, filters, the columns menu and the table's own actions. While rows are
 * selected, the same row becomes the bulk bar: how many are selected, the actions for them and
 * "Clear selection".
 *
 *   <Table toolbar={
 *     <TableToolbar label="Claims" title="Claims" count="128 claims" selectedCount={selected.length}
 *       bulkActions={<Button size="sm" variant="outline">Assign</Button>} onClearSelection={clear}>
 *       <SearchField size="sm" landmark={false} label="Search claims" ... />
 *       <FilterMenu ... />
 *       <TableToolbarActions>
 *         <TableColumnsMenu columns={columns} onColumnsChange={setColumns} />
 *         <Button size="sm" variant="outline" leadingIcon="export">Export</Button>
 *       </TableToolbarActions>
 *     </TableToolbar>
 *   }>
 *
 *   TableToolbar         the named group, one row: title and count at the start, then at the end of
 *                        the same row the search, the filters and TableToolbarActions; the tools
 *                        drop under the title only when the row cannot hold both: the search full
 *                        width, then the filters, then the actions on a line of their own, full
 *                        width (the filled button last, never alone at the end of a line). The bulk bar takes the whole row's place
 *                        while selectedCount is more than 0, at the same height
 *   TableToolbarActions  the table's own actions, pushed to the end of the row
 *   TableColumnsMenu     "Columns": an sm outline Button that opens a Dropdown menu with a checkbox
 *                        item per column; a column that must stay (the name) is ticked and disabled,
 *                        and the last shown column cannot be hidden
 *
 * Measured on Untitled UI's tables (title with a count badge, sm 36 controls) and filter bars, on
 * AlignUI's data table (a selection column with a select-all checkbox) and on Wise's transactions
 * (title | search | filters on one row). The title is content-bold (16/24), the same style as the
 * default CardTitle, so a table and the cards beside it read as one set of section titles; the search is 320 wide on the row (it grows when the tools wrap); every control in the
 * row is sm (36), space-8 apart, space-16 from the title.
 *
 * RSSB-GAP: token · table-toolbar-search-width (320) · the search's width on the row · uses
 * top-bar-search-max-width (the same value and role: one search field in a bar) · no token of its own
 *
 * Keyboard: Tab moves through the tools in order. When the bulk bar replaces the tools, the count
 * is announced (polite); "Clear selection" clears it, and focus then goes to the first tool.
 *
 * Needs: button.tsx, dropdown-menu.tsx (@radix-ui/react-dropdown-menu), icon.tsx and icon-data.ts
 * beside this file, the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS
 * 3.4+ and the cn helper. Put it in the toolbar slot of the RSSB Table.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuTrigger } from "./dropdown-menu";

/**
 * Colour classes per part, read by npm run check:contrast and npm run specs. The title is a section
 * title on the Table's bg-surface frame; the count text-secondary beside it; the bulk bar's count
 * text-primary. The controls are the components' own.
 */
const colours = {
  title: {
    bg: "bg-surface",
    fg: "text-primary",
  },
  count: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
  selected: {
    bg: "bg-surface",
    fg: "text-primary",
  },
};

/* ---- Words -------------------------------------------------------------------------------------- */

/** Every word the toolbar shows or announces. English by default; pass the translations in text. */
export type TableToolbarText = {
  /** The bulk bar's count, shown and announced: "3 selected". */
  selected: (count: number) => string;
  /** The Button that clears the selection: "Clear selection". */
  clearSelection: string;
  /** The columns menu's Button and its heading: "Columns". */
  columns: string;
};

export const defaultTableToolbarText: TableToolbarText = {
  selected: (n) => `${n.toLocaleString("en")} selected`,
  clearSelection: "Clear selection",
  columns: "Columns",
};

/* ---- TableToolbar ------------------------------------------------------------------------------- */

export type TableToolbarProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "role" | "title"> & {
  /** What the tools act on, from the translation files ("Claims"). Names the group for screen readers. */
  label: string;
  /** The table's title, at the start of the row (content-bold, as the default CardTitle), the tools at its end: "Claims". Leave out when a heading above the table names it. */
  title?: React.ReactNode;
  /** The heading level of the title: h2 (default) or h3 under a page section. */
  titleAs?: "h2" | "h3" | "h4";
  /** Beside the title, text-secondary: how many rows ("128 claims"). */
  count?: React.ReactNode;
  /** How many rows are selected; above 0 the bulk bar takes the tools' place. */
  selectedCount?: number;
  /** The actions for the selected rows, sm Buttons ("Assign", "Export selected"); a destructive one last. */
  bulkActions?: React.ReactNode;
  /** Clears the selection: shows "Clear selection" in the bulk bar. */
  onClearSelection?: () => void;
  /** The words, from the translation files; English by default. */
  text?: Partial<TableToolbarText>;
  /** The tools, in order: SearchField size="sm" landmark={false}, FilterMenu or a FilterBar, then TableToolbarActions. */
  children?: React.ReactNode;
};

/** The row above a Table's rows: title and count at the start, search, filters and actions at the end of the same row (sm controls, gap space-8), wrapping under the title only when they do not fit; the bulk bar in the row's place while rows are selected. className is layout only. */
export const TableToolbar = React.forwardRef<HTMLDivElement, TableToolbarProps>(function TableToolbar(
  { label, title, titleAs: Heading = "h2", count, selectedCount = 0, bulkActions, onClearSelection, text: textProp, className, children, ...props },
  ref,
) {
  const text = React.useMemo(() => ({ ...defaultTableToolbarText, ...textProp }), [textProp]);
  const bulk = selectedCount > 0;
  const root = React.useRef<HTMLDivElement | null>(null);
  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      root.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  // Clear selection unmounts with the bulk bar: focus moves to the first tool instead of the page.
  const refocus = React.useRef(false);
  React.useEffect(() => {
    if (bulk || !refocus.current) return;
    refocus.current = false;
    root.current?.querySelector<HTMLElement>("[data-part=tools] input, [data-part=tools] button:not(:disabled)")?.focus();
  }, [bulk]);

  /* One row: the title and count at the start, the tools at the end, centred on one line, the search
     at its 320. When the row cannot hold the title, space-16 and the tools at their own widths, the
     tools wrap to a line of their own under the title and the search grows to the full width. The
     toolbar measures its own width and its content (a ResizeObserver), not the window: a narrow card
     on a wide screen stacks the same way. Without a title the tools are the row: search at the start,
     actions at the end. The bulk bar takes the whole row's place at the same height. */
  const [stacked, setStacked] = React.useState(false);
  const titled = Boolean(title) && !bulk;
  const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || !titled) return;
    const measure = () => {
      const css = getComputedStyle(el);
      const gap = parseFloat(css.columnGap) || 0;
      const search = parseFloat(css.getPropertyValue("--rssb-top-bar-search-max-width")) || 0;
      const head = el.querySelector<HTMLElement>("[data-part=title]");
      const tools = el.querySelector<HTMLElement>("[data-part=tools]");
      if (!head || !tools) return;
      const inner = parseFloat(getComputedStyle(tools).columnGap) || 0;
      const headWidth = [...head.children].reduce((w, c, i) => w + c.getBoundingClientRect().width + (i ? parseFloat(getComputedStyle(head).columnGap) || 0 : 0), 0);
      const items = [...tools.children] as HTMLElement[];
      const toolsWidth = items.reduce((w, c, i) => w + (c.dataset.rssb === "search-field" ? search : c.getBoundingClientRect().width) + (i ? inner : 0), 0);
      setStacked(Math.ceil(headWidth + gap + toolsWidth) > Math.floor(el.clientWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [titled, count, children]);

  return (
    <div
      ref={setRefs}
      role="group"
      aria-label={label}
      data-rssb="table-toolbar"
      data-bulk={bulk ? "" : undefined}
      data-titled={title ? "" : undefined}
      {...props}
      data-stacked={titled && stacked ? "" : undefined}
      className={cn("flex w-full min-w-0 gap-16", titled && stacked ? "flex-col items-stretch" : "items-center", className)}
    >
      {bulk ? (
        <div data-part="bulk" className="flex min-h-control-sm-height min-w-0 flex-1 flex-wrap items-center gap-8">
          <p className={cn("me-8 text-content-bold", colours.selected.fg)}>{text.selected(selectedCount)}</p>
          {bulkActions}
          {onClearSelection ? (
            <Button
              variant="ghost"
              size="sm"
              className="ms-auto"
              onClick={() => {
                refocus.current = true;
                onClearSelection();
              }}
            >
              {text.clearSelection}
            </Button>
          ) : null}
        </div>
      ) : (
        <>
          {title ? (
            <div data-part="title" className="flex min-h-control-sm-height min-w-0 flex-1 flex-wrap items-center gap-x-8">
              <Heading className={cn("m-0 text-content-bold", colours.title.fg)}>{title}</Heading>
              {count ? <span className={cn("text-caption-regular", colours.count.fg)}>{count}</span> : null}
            </div>
          ) : null}
          <div
            data-part="tools"
            className={cn(
              "flex min-w-0 items-center gap-8",
              !title
                ? "flex-1 flex-wrap [&>[data-rssb=search-field]]:flex-[0_1_var(--rssb-top-bar-search-max-width)]"
                : stacked
                  ? "flex-wrap [&>[data-rssb=search-field]]:basis-full [&>[data-part=actions]]:ms-0 [&>[data-part=actions]]:basis-full [&>[data-part=actions]>*]:flex-1"
                  : "shrink-0 justify-end [&>[data-rssb=search-field]]:flex-[0_0_var(--rssb-top-bar-search-max-width)]",
            )}
          >
            {children}
          </div>
        </>
      )}
      <span role="status" className="sr-only">
        {bulk ? text.selected(selectedCount) : ""}
      </span>
    </div>
  );
});

/* ---- TableToolbarActions ------------------------------------------------------------------------ */

export type TableToolbarActionsProps = React.HTMLAttributes<HTMLDivElement>;

/** The table's own actions (Columns, Export, Add employee), at the end of the tool row; they wrap under the tools on a narrow screen. */
export const TableToolbarActions = React.forwardRef<HTMLDivElement, TableToolbarActionsProps>(function TableToolbarActions({ className, ...props }, ref) {
  return <div ref={ref} data-part="actions" {...props} className={cn("ms-auto flex flex-wrap items-center gap-8", className)} />;
});

/* ---- TableColumnsMenu --------------------------------------------------------------------------- */

/** One column the columns menu can show or hide. */
export type TableColumn = {
  /** Unique, the key the product uses to render the column. */
  id: string;
  /** The column's header text. */
  label: string;
  /** Shown now. */
  visible: boolean;
  /** Always shown (the name or ID that says what a row is): ticked and disabled in the menu. */
  required?: boolean;
};

export type TableColumnsMenuProps = {
  /** Every column the table can show, in the table's order. */
  columns: TableColumn[];
  /** Called with the columns, one visible flag changed. Keep the choice for the person (local storage). */
  onColumnsChange: (columns: TableColumn[]) => void;
  /** The words, from the translation files; English by default. */
  text?: Partial<TableToolbarText>;
};

/** "Columns": an sm outline Button (setting-4) that opens a Dropdown menu with a checkbox item per column; the menu stays open while people tick. */
export function TableColumnsMenu({ columns, onColumnsChange, text: textProp }: TableColumnsMenuProps) {
  const text = { ...defaultTableToolbarText, ...textProp };
  const shown = columns.filter((c) => c.visible).length;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline" size="sm" leadingIcon="setting-4" data-part="columns">
          {text.columns}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{text.columns}</DropdownMenuLabel>
        {columns.map((c) => (
          <DropdownMenuCheckboxItem
            key={c.id}
            checked={c.visible}
            disabled={c.required || (c.visible && shown === 1)}
            onSelect={(event) => event.preventDefault()}
            onCheckedChange={(visible) => onColumnsChange(columns.map((x) => (x.id === c.id ? { ...x, visible } : x)))}
          >
            {c.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
