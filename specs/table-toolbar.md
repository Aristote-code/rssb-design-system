# Table toolbar: rules for agents

The row above a [Table](table.md)'s rows (its `toolbar` slot): title and count, a [SearchField](search-field.md), filters, the columns menu and the table's own actions. Ticked rows act through the [Selection bar](selection-bar.md), which floats at the bottom of the window; the toolbar stays as it is. Facts (props, values, tokens) of TableToolbar, TableToolbarActions and TableColumnsMenu are in [table-toolbar.spec.json](table-toolbar.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/table-toolbar.tsx` to `components/ui/table-toolbar.tsx` unchanged (with button.tsx, dropdown-menu.tsx and the Icon files), then:

```tsx
import { Button } from "@/components/ui/button";
import { SearchField } from "@/components/ui/search-field";
import { TableToolbar, TableToolbarActions } from "@/components/ui/table-toolbar";

export function ClaimsToolbar({ count }: { count: number }) {
  return (
    <TableToolbar label="Claims" title="Claims" count={`${count} claims`}>
      <SearchField size="sm" landmark={false} label="Search claims" placeholder="Claim number or member" />
      <TableToolbarActions>
        <Button size="sm" variant="outline" leadingIcon="export">Export</Button>
      </TableToolbarActions>
    </TableToolbar>
  );
}
```

## Rules

1. **Put it in the Table's `toolbar` slot.** One toolbar per table.
2. **One row: the title at the start, the tools at the end.** With a `title`, the title (`content-bold`, the same style as the default CardTitle, so a table and the cards beside it share one section-title style) and its count sit at the start of the row and the tools at its end, in this order: search, filters, then the table's own actions in `TableToolbarActions`, centred on one line with the title. Only when the row cannot hold both (a narrow card, a phone) do the tools stack under the title, in order: the search across the full width, the filters, then the actions on a line of their own, full width (the filled button last); the component does this by wrapping, so never add a breakpoint or a second row yourself. Without a `title` (a heading above the table names it), the search is at the start and the actions at the end.
3. **The search takes no width class:** the toolbar gives it 320 on the title's row and the full width when the tools wrap, the same on every table. A title stands alone: no sentence under it.
4. **Every control is sm (36):** `SearchField size="sm" landmark={false}`, FilterMenu, sm Buttons. One primary Button at most (the table's main action).
5. **Row selection:** a Checkbox column named per row ("Select CL-2026-00418"), a select-all Checkbox in the header (indeterminate while some are ticked) and `selected` on the TableRow. The actions for ticked rows go in a [SelectionBar](selection-bar.md), never in the toolbar.
6. **The toolbar's actions are the table's own** (Add employee, Export all), not actions on rows: a row opens its record by its link.
7. **Columns:** `TableColumnsMenu`; mark the column that says what a row is as `required`; keep the person's choice.
8. **Never restyle.** `className` is layout only.

## Good examples

### Employees, with a Selection bar for ticked rows

```tsx
import { Button } from "@/components/ui/button";
import { SelectionBar } from "@/components/ui/selection-bar";
import { TableToolbar, TableToolbarActions } from "@/components/ui/table-toolbar";

export function EmployeesToolbar({ selected, clear }: { selected: number; clear: () => void }) {
  return (
    <>
      <TableToolbar label="Employees" title="Employees">
        <TableToolbarActions>
          <Button size="sm" variant="outline" leadingIcon="user-add">Add employee</Button>
        </TableToolbarActions>
      </TableToolbar>
      {/* After the Table: floats at the bottom of the window while rows are ticked. */}
      <SelectionBar
        label="Selected employees"
        count={selected}
        onClear={clear}
        actions={[
          { id: "declare", label: "Declare for November", icon: "document-text" },
          { id: "left", label: "Mark as left", icon: "user-remove", destructive: true },
        ]}
      />
    </>
  );
}
```

### Columns menu

```tsx
import { useState } from "react";
import { TableColumnsMenu, TableToolbar, TableToolbarActions, type TableColumn } from "@/components/ui/table-toolbar";

export function ClaimsColumns() {
  const [columns, setColumns] = useState<TableColumn[]>([
    { id: "member", label: "Member", visible: true, required: true },
    { id: "district", label: "District", visible: false },
  ]);
  return (
    <TableToolbar label="Claims">
      <TableToolbarActions>
        <TableColumnsMenu columns={columns} onColumnsChange={setColumns} />
      </TableToolbarActions>
    </TableToolbar>
  );
}
```

### With filters

```tsx
import { useState } from "react";
import { FilterMenu } from "@/components/ui/filter-bar";
import { SearchField } from "@/components/ui/search-field";
import { TableToolbar } from "@/components/ui/table-toolbar";

export function InvoicesToolbar() {
  const [status, setStatus] = useState<string[]>([]);
  return (
    <TableToolbar label="Invoices" title="Invoices">
      <SearchField size="sm" landmark={false} label="Search invoices" placeholder="Invoice number" />
      <FilterMenu label="Status" options={[{ value: "paid", label: "Paid" }]} value={status} onValueChange={setStatus} />
    </TableToolbar>
  );
}
```

### Translated

```tsx
import { TableColumnsMenu, TableToolbar, TableToolbarActions, type TableColumn } from "@/components/ui/table-toolbar";

export function BarreFr({ columns, setColumns }: { columns: TableColumn[]; setColumns: (c: TableColumn[]) => void }) {
  return (
    <div lang="fr">
      <TableToolbar label="Demandes" title="Demandes">
        <TableToolbarActions>
          <TableColumnsMenu columns={columns} onColumnsChange={setColumns} text={{ columns: "Colonnes" }} />
        </TableToolbarActions>
      </TableToolbar>
    </div>
  );
}
```

## Bad examples, with the fix

### Search and filters under the title when they fit beside it (review only)

```tsx bad
import { FilterMenu } from "@/components/ui/filter-bar";
import { SearchField } from "@/components/ui/search-field";

export function StackedHeader({ status, setStatus }: { status: string[]; setStatus: (v: string[]) => void }) {
  return (
    <div className="flex flex-col gap-16">
      <h2 className="text-feature-bold text-primary">Applications</h2>
      <div className="flex gap-8">
        <SearchField size="sm" landmark={false} label="Search applications" placeholder="Application number or name" />
        <FilterMenu label="Status" options={[{ value: "pending", label: "Pending" }]} value={status} onValueChange={setStatus} />
      </div>
    </div>
  );
}
```

Fix: `TableToolbar` with `title="Applications"` and the SearchField and FilterMenu as its children: the title and the tools share one row, and the tools wrap under the title only when they do not fit.

### md controls and a raw search input

```tsx bad raw-element
import { Button } from "@/components/ui/button";
import { TableToolbar } from "@/components/ui/table-toolbar";

export function Toolbar() {
  return (
    <TableToolbar label="Claims">
      <input placeholder="Search" />
      <Button>Export</Button>
    </TableToolbar>
  );
}
```

Fix: `SearchField size="sm" landmark={false}` with a label, and sm Buttons: one size across the row.

### The selection mode of the toolbar

```tsx bad unknown-prop arbitrary-length
import { TableToolbar } from "@/components/ui/table-toolbar";

export function Toolbar({ n, clear }: { n: number; clear: () => void }) {
  return <TableToolbar label="Claims" selectedCount={n} onClearSelection={clear} className="h-[52px]" />;
}
```

Fix: the toolbar stays as it is while rows are ticked; pass the count and clear to a [SelectionBar](selection-bar.md) after the Table. The height comes from the sm controls.
