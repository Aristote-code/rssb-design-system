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
 *   TableToolbar         the named group: title and count, then the tools in a wrapping row; the
 *                        bulk bar in their place while selectedCount is more than 0
 *   TableToolbarActions  the table's own actions, pushed to the end of the row
 *   TableColumnsMenu     "Columns": an sm outline Button that opens a Dropdown menu with a checkbox
 *                        item per column; a column that must stay (the name) is ticked and disabled,
 *                        and the last shown column cannot be hidden
 *
 * Measured on Untitled UI's tables (title with a count badge, sm 36 controls, search at the start,
 * actions at the end) and filter bars, and on AlignUI's data table (a selection column with a
 * select-all checkbox). Every control in the row is sm (36).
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
 * Colour classes per part, read by npm run check:contrast and npm run specs. The title is a card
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
  /** The table's title, shown at the start (feature-bold): "Claims". Leave out when a heading above the table names it. */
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

/** The row above a Table's rows: title and count, then search, filters and actions in a wrapping row of sm controls (gap space-8); the bulk bar while rows are selected. className is layout only. */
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

  return (
    <div ref={setRefs} role="group" aria-label={label} data-rssb="table-toolbar" data-bulk={bulk ? "" : undefined} {...props} className={cn("flex w-full min-w-0 flex-col gap-16", className)}>
      {title && !bulk ? (
        <div data-part="title" className="flex min-w-0 flex-wrap items-baseline gap-8">
          <Heading className={cn("text-feature-bold", colours.title.fg)}>{title}</Heading>
          {count ? <span className={cn("text-caption-regular", colours.count.fg)}>{count}</span> : null}
        </div>
      ) : null}
      {bulk ? (
        <div data-part="bulk" className="flex min-h-control-sm-height min-w-0 flex-wrap items-center gap-8">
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
        <div data-part="tools" className="flex min-w-0 flex-wrap items-center gap-8">
          {children}
        </div>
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
