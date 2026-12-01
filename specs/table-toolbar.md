# Table toolbar: rules for agents

The row above a [Table](table.md)'s rows (its `toolbar` slot): title and count, a [SearchField](search-field.md), filters, the columns menu and the table's actions; while rows are selected, the bulk bar with the count, the actions for them and Clear selection. Facts (props, values, tokens) of TableToolbar, TableToolbarActions and TableColumnsMenu are in [table-toolbar.spec.json](table-toolbar.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/table-toolbar.tsx` to `components/ui/table-toolbar.tsx` unchanged (with button.tsx, dropdown-menu.tsx and the Icon files), then:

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
5. **Row selection:** a Checkbox column named per row ("Select CL-2026-00418"), a select-all Checkbox in the header (indeterminate while some are ticked), `selected` on the TableRow, and `selectedCount` on the toolbar.
6. **Bulk actions** say what they do to the selected rows ("Assign to me", "Export selected"), as sm Buttons; a destructive one last, with a confirmation. Give `onClearSelection`.
7. **Columns:** `TableColumnsMenu`; mark the column that says what a row is as `required`; keep the person's choice.
8. **Never restyle.** `className` is layout only.

## Good examples

### Bulk bar for employees

```tsx
import { Button } from "@/components/ui/button";
import { TableToolbar } from "@/components/ui/table-toolbar";

export function EmployeesToolbar({ selected, clear }: { selected: number; clear: () => void }) {
  return (
    <TableToolbar
      label="Employees"
      title="Employees"
      selectedCount={selected}
      onClearSelection={clear}
      bulkActions={
        <>
          <Button size="sm" variant="outline">Declare for November</Button>
          <Button size="sm" variant="destructive" leadingIcon="user-remove">Mark as left</Button>
        </>
      }
    >
      <Button size="sm" variant="outline" leadingIcon="user-add" className="ms-auto">Add employee</Button>
    </TableToolbar>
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
import { TableToolbar } from "@/components/ui/table-toolbar";

export function BarreFr({ selected, clear }: { selected: number; clear: () => void }) {
  return (
    <div lang="fr">
      <TableToolbar label="Demandes" title="Demandes" selectedCount={selected} onClearSelection={clear} text={{ selected: (n) => `${n} sélectionnées`, clearSelection: "Effacer la sélection" }} />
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

### A selection bar built by hand

```tsx bad unknown-prop arbitrary-length
import { TableToolbar } from "@/components/ui/table-toolbar";

export function Toolbar({ n }: { n: number }) {
  return <TableToolbar label="Claims" selected={n} className="h-[52px]" />;
}
```

Fix: `selectedCount` turns the toolbar into the bulk bar, with the count announced and Clear selection; the height comes from the sm controls.

### Every action in the bulk bar as primary

```tsx bad
import { Button } from "@/components/ui/button";
import { TableToolbar } from "@/components/ui/table-toolbar";

export function Toolbar() {
  return (
    <TableToolbar label="Claims" selectedCount={2} bulkActions={<><Button size="sm">Assign</Button><Button size="sm">Export</Button></>} />
  );
}
```

Fix (review only): bulk actions are outline sm Buttons; at most one primary Button on the view.
