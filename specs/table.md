# Table: rules for agents

A table shows rows of records people compare across columns and act on: claims, contributions, members, health facilities. Facts (props, values, tokens) are in [table.spec.json](table.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/table.tsx` to `components/ui/table.tsx` unchanged, beside `button.tsx`, `checkbox.tsx`, `dropdown-menu.tsx`, `skeleton.tsx`, `spinner.tsx` and the Icon files, then:

```tsx
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function ClaimsTable() {
  return (
    <Table>
      <TableCaption visuallyHidden>Your claims</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Claim</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell primary>CLM-2026-0142</TableCell>
          <TableCell align="end">184,500</TableCell>
          <TableCell>
            <Badge variant="primary">In review</Badge>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

## Anatomy

| Part | What it is |
|---|---|
| Frame | `Table`: `bg-surface`, a `border-default` edge, `radius-lg`. Holds the toolbar, the scrolling region with the `<table>`, and the footer. |
| toolbar | Above the rows, `border-default` under it, padding 16: the title, a SearchField, filters and actions; the selection bar while rows are selected. |
| TableCaption | Names the table and its scrolling region. `visuallyHidden` when a heading or the toolbar already names it. |
| TableHead | `caption-medium` `text-secondary`, no fill band, a `border-default` hairline under the header row, 48 tall (44 in compact). `align="end"` on a numeric column, as its cells. With `sort`, a button with the sort icon. |
| TableCell | `caption-regular` `text-primary`; `align="end"` right-aligns with tabular figures. Rows are divided by `border-default`. |
| TableRowActions | At most one visible ghost Button `sm`, then a ghost more Button opening a Dropdown menu; with `contextMenu`, the same menu on a right-click of the row. In a stacked card, its own last line from the start, the Buttons at full touch size. |
| TableSelectAll / TableSelectRow | The header and row Checkboxes (`sm`) of a selectable table, driven by useTableSelection. |
| TableExpandButton / TableExpandedRow | A chevron Button in the first cell and the detail row it opens (`bg-subtle`, spanning every column). |
| TableLoading / TableEmpty | Skeleton rows; one row spanning every column for an EmptyState at size `sm`. |
| footer | Under the rows, `border-default` over it: PaginationSummary, PaginationPageSize and Pagination. |

## Rules

1. **A table for records, not layout.** Use it when people compare values down columns. One record's details are a description list; a list of a few items with one action each is a list.
2. **Always a caption.** `TableCaption`, `visuallyHidden` when the heading or toolbar above already says it. It names the scrolling region too.
3. **Headers:** one or two words, sentence case, the unit in the label ("Amount (RWF)", "Paid on"). No units in the cells when every row shares them.
4. **One fact per cell, on one line.** No second line of muted text under a value (a phone under a name, a role under a person, a scheme under a message, a note under a status Badge): give the fact its own column, or leave it to the record's Drawer, which the primary cell opens. Amounts and counts `align="end"`. Dates in the product's format ("12 Nov 2026"). An empty cell is `<TableNoValue />`, never blank.
5. **Status is a Badge word** (`Badge` `sm`): "Paid", "Overdue". Never colour alone; money direction by sign ("+", "−").
6. **The record link is the main action.** Put the reference or name as a link in the `primary` cell. Rows are never clickable as a whole.
7. **Row actions:** `TableRowActions` with at most one visible labelled ghost Button and the rest in its menu. No eye / pencil / trash icon rows, no red icons in rows; delete is the last menu item and confirms in an alertdialog. `contextMenu` opens the same menu on a right-click of the row, for officer tables people work through all day; the more Button always stays (touch, keyboards). A row with one labelled action and no menu still puts it in `TableRowActions` (`primaryAction`, no children), never a bare Button in the cell: in a stacked table the actions take their own line at the end of the card, from its start (a labelled first Button pulled back by its own padding, so its label lines up with the text above), and their Buttons grow to full touch targets (at least 40 square, 48 under a coarse pointer), so a wide label ("View changes", "Resend") never runs over the card's title or values.
8. **Selection:** useTableSelection(keys) with `TableSelectAll` in the first header and `TableSelectRow` in each first cell (named for the row); TableRow selected={selection.isSelected(key)}. The header Checkbox selects the rows shown and shows the mixed state; Shift-click ticks a range. Put selection.count and selection.clear in `TableToolbar` (`selectedCount`, `onClearSelection`): it becomes the bulk bar and announces the count. Turn row actions off while rows are selected.
9. **Sorting:** useTableSort(rows, { columns }) and {...sortProps("amount")} on sortable columns only. Dates and amounts start descending (firstDirection). The table announces "Sorted by Amount (RWF), descending" itself; a server-sorted table passes `sort` and `onSortChange` from its query.
10. **Density by who reads the list:** `compact` (rows 44, `sm` controls in the cells) for dense staff grids read many rows at a time (a reconciliation, figures compared across columns); `comfortable` (rows 56, the default) for member and employer lists, and for staff queues and logs whose rows open a Drawer (an officer's queue, an audit log), on touch screens too. The first and last cells keep 24 to the frame's outer edge (23 of padding inside the 1px edge), the toolbar 24 all round, so the toolbar's title, the first column and the footer's count share one start line.
11. **Phones:** a list whose columns do not fit a phone stacks: `responsive="stack"` turns each row into a card below 768, for member lists and for staff queues and logs alike, because scrolling sideways hides the columns people came for (an audit log's What and Details are off screen at 390). In a card every column is a label / value line under the primary cell; an empty cell (an action only some rows have) prints no line; the row actions take the card's last line (rule 7); `hideInStack` leaves out a column that does not matter on a phone. Keep `responsive="scroll"` (the default) only for a wide data grid people compare across columns, such as a reconciliation or figures month by month: it keeps the columns and scrolls sideways inside the region.
12. **States:** loading is `TableLoading`, shown after the Skeleton loading delay; nothing yet, no results and errors are `TableEmpty` with `EmptyState size="sm"`. The header, the search with its query and the filters stay.
13. **Toolbar search** is a `SearchField size="sm"` with `landmark={false}` and no width class: the TableToolbar sets its width (320 on the title's row, the full width when the tools wrap under the title), the same on every table.
14. **Never restyle.** `className` on `Table` is layout only (margin, width); colours, padding and type come from the component.
15. **Expandable rows** for a few details people check without leaving the list (a beneficiary's documents, a claim's lines): `TableExpandButton` in the first cell (the chevron at the start, under a header cell named "Details" for screen readers) with `expanded` and `controls`, and the `TableExpandedRow` with that id right after its row. Enter or Space on the chevron opens and closes it; several rows may be open. More than a few facts, or anything to act on, belongs on the record's page or in a Drawer.
16. **`info`** on a TableHead puts an [InfoTip](info-tip.md) after the heading, outside the sort button: what the column's figure means.
17. **Column widths come from the content.** Cells do not wrap, so every column is as wide as its longest value. A column whose text must wrap (a failure reason, a note) wraps inside a `whitespace-normal` element in its cells, and its TableHead takes a share of the table, `className="w-1/4"` (or `w-1/3`), so the text breaks at a readable width and never one word to a line. Never borrow another component's width token for a column (`min-w-menu-min-width` is the DropdownMenu's).

## Good examples

### An expandable row with its details

```tsx
"use client";
import * as React from "react";
import { Table, TableBody, TableCaption, TableCell, TableExpandButton, TableExpandedRow, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function Beneficiaries() {
  const [open, setOpen] = React.useState(false);
  return (
    <Table>
      <TableCaption visuallyHidden>Beneficiaries</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead><span className="sr-only">Details</span></TableHead>
          <TableHead>Beneficiary</TableHead>
          <TableHead align="end">Share (%)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell><TableExpandButton label="Uwimana Claudine" expanded={open} controls="ben-1-details" onClick={() => setOpen(!open)} /></TableCell>
          <TableCell primary>Uwimana Claudine</TableCell>
          <TableCell align="end">50</TableCell>
        </TableRow>
        <TableExpandedRow id="ben-1-details" expanded={open}>Marriage certificate and National ID received.</TableExpandedRow>
      </TableBody>
    </Table>
  );
}
```

### Contributions with status

```tsx
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function Contributions() {
  return (
    <Table>
      <TableCaption>Contributions declared in 2026</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Period</TableHead>
          <TableHead align="end">Amount due (RWF)</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>November 2026</TableCell>
          <TableCell align="end">3,865,200</TableCell>
          <TableCell>
            <Badge variant="success">Paid</Badge>
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell>October 2026</TableCell>
          <TableCell align="end">3,772,600</TableCell>
          <TableCell>
            <Badge variant="error">Overdue</Badge>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

### Claim row with a link and a menu

```tsx
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Link } from "@/components/ui/link";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableRowActions } from "@/components/ui/table";

export function ClaimRow() {
  return (
    <Table>
      <TableCaption visuallyHidden>Your claims</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Claim</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell primary>
            <Link variant="cell" href="/claims/CLM-2026-0142">
              CLM-2026-0142
            </Link>
          </TableCell>
          <TableCell align="end">184,500</TableCell>
          <TableCell>
            <TableRowActions label="claim CLM-2026-0142">
              <DropdownMenuItem leadingIcon="document-download">Download receipt</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" leadingIcon="trash">
                Delete claim
              </DropdownMenuItem>
            </TableRowActions>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

### A selectable row

```tsx
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function Employees() {
  return (
    <Table>
      <TableCaption visuallyHidden>Employees</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <Checkbox size="sm" aria-label="Select all employees" checked="indeterminate" />
          </TableHead>
          <TableHead>Name</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow selected>
          <TableCell>
            <Checkbox size="sm" aria-label="Select Uwase Aline" checked />
          </TableCell>
          <TableCell primary>Uwase Aline</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>
            <Checkbox size="sm" aria-label="Select Habimana Eric" />
          </TableCell>
          <TableCell primary>Habimana Eric</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

### Selection with the bulk bar

```tsx
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableSelectAll, TableSelectRow, useTableSelection } from "@/components/ui/table";
import { TableToolbar } from "@/components/ui/table-toolbar";

const EMPLOYEES = [
  { id: "1199780012345671", name: "Uwase Aline" },
  { id: "1198870023456782", name: "Habimana Eric" },
];

export function Employees() {
  const selection = useTableSelection(EMPLOYEES.map((e) => e.id));
  return (
    <Table
      toolbar={
        <TableToolbar
          label="Employees"
          title="Employees"
          selectedCount={selection.count}
          onClearSelection={selection.clear}
          bulkActions={<Button size="sm" variant="outline">Declare for November</Button>}
        />
      }
    >
      <TableCaption visuallyHidden>Employees</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <TableSelectAll selection={selection} label="employees" />
          </TableHead>
          <TableHead>Name</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {EMPLOYEES.map((e) => (
          <TableRow key={e.id} selected={selection.isSelected(e.id)}>
            <TableCell>
              <TableSelectRow selection={selection} value={e.id} label={e.name} />
            </TableCell>
            <TableCell primary>{e.name}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

### Sorted columns

```tsx
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, useTableSort } from "@/components/ui/table";

type Payment = { month: string; paidOn: Date; amount: number };

export function PensionPayments({ payments }: { payments: Payment[] }) {
  const { rows, sortProps } = useTableSort(payments, {
    columns: { paidOn: (p) => p.paidOn, amount: (p) => p.amount },
    initial: { column: "paidOn", direction: "descending" },
    firstDirection: { paidOn: "descending", amount: "descending" },
  });
  return (
    <Table>
      <TableCaption>Pension payments</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Month</TableHead>
          <TableHead {...sortProps("paidOn")}>Paid on</TableHead>
          <TableHead align="end" {...sortProps("amount")}>
            Amount (RWF)
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((p) => (
          <TableRow key={p.month}>
            <TableCell>{p.month}</TableCell>
            <TableCell>{p.paidOn.toLocaleDateString("en-GB")}</TableCell>
            <TableCell align="end">{p.amount.toLocaleString("en-US")}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

### The row menu on a right-click too

```tsx
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Link } from "@/components/ui/link";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableRowActions } from "@/components/ui/table";

export function Facilities() {
  return (
    <Table density="compact">
      <TableCaption visuallyHidden>Contracted health facilities</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Facility</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell primary>Kibagabaga District Hospital</TableCell>
          <TableCell>
            <TableRowActions label="Kibagabaga District Hospital" contextMenu>
              <DropdownMenuItem leadingIcon="task-square">Review claims</DropdownMenuItem>
              <DropdownMenuItem leadingIcon="document-download">Download contract</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" leadingIcon="trash">
                End contract
              </DropdownMenuItem>
            </TableRowActions>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

### Loading under the real header

```tsx
import { Table, TableBody, TableCaption, TableHead, TableHeader, TableLoading, TableRow } from "@/components/ui/table";

export function ClaimsLoading() {
  return (
    <Table>
      <TableCaption visuallyHidden>Your claims</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Claim</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableLoading label="Loading claims" />
      </TableBody>
    </Table>
  );
}
```

### No results, the header kept

```tsx
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCaption, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function NoMatchingCases({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <Table>
      <TableCaption visuallyHidden>Benefits to review</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Case</TableHead>
          <TableHead>Member</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableEmpty>
          <EmptyState
            size="sm"
            variant="no-results"
            titleAs="h3"
            title={`No cases match "${query}"`}
            description="Check the case number, or search by the member's name."
            actions={
              <Button variant="secondary" onClick={onClear}>
                Clear search
              </Button>
            }
          />
        </TableEmpty>
      </TableBody>
    </Table>
  );
}
```

### A column that wraps

```tsx
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function FailedMessages() {
  return (
    <Table density="compact">
      <TableCaption visuallyHidden>Failed messages</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Reference</TableHead>
          <TableHead className="w-1/4">Status</TableHead>
          <TableHead>Sent</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell primary>SMS-2026-118204</TableCell>
          <TableCell>
            <span className="grid justify-items-start gap-4 whitespace-normal">
              <Badge variant="error" showDot>
                Failed
              </Badge>
              <span className="text-caption-regular text-secondary">Phone switched off or out of reach (expired after 48 h)</span>
            </span>
          </TableCell>
          <TableCell>14 Dec 2026, 21:40</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

### Totals row

```tsx
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function Declaration() {
  return (
    <Table>
      <TableCaption>November 2026 declaration</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Contribution</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Pension (employee 3%)</TableCell>
          <TableCell align="end">1,159,560</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Pension (employer 3%)</TableCell>
          <TableCell align="end">1,159,560</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total due</TableCell>
          <TableCell align="end">2,319,120</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
```

### A member's claims as cards on a phone

```tsx
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function MemberClaims() {
  return (
    <Table responsive="stack">
      <TableCaption visuallyHidden>Your claims</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Claim</TableHead>
          <TableHead hideInStack>Submitted on</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell primary>CLM-2026-0142</TableCell>
          <TableCell>20 Nov 2026</TableCell>
          <TableCell align="end">184,500</TableCell>
          <TableCell>
            <Badge variant="primary">In review</Badge>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

### A staff log that stacks on a phone, its action on the card's last line

```tsx
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableRowActions } from "@/components/ui/table";

export function AuditLog({ onViewChanges }: { onViewChanges: () => void }) {
  return (
    <Table density="compact" responsive="stack">
      <TableCaption visuallyHidden>Audit log, newest first</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>When</TableHead>
          <TableHead>Person</TableHead>
          <TableHead>Action</TableHead>
          <TableHead>What</TableHead>
          <TableHead>Details</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>14 Dec 2026, 09:12</TableCell>
          <TableCell>Mukamana Grace</TableCell>
          <TableCell>
            <Badge variant="neutral">Edited and resent</Badge>
          </TableCell>
          <TableCell primary>MSG-2026-18204</TableCell>
          <TableCell>Wording changed</TableCell>
          <TableCell>
            <TableRowActions
              label="entry MSG-2026-18204"
              primaryAction={
                <Button variant="ghost" size="sm" onClick={onViewChanges}>
                  View changes
                </Button>
              }
            />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

## Bad examples, with the fix

### A size the table does not have

```tsx bad unknown-prop
import { Table, TableBody, TableCaption, TableCell, TableHeader, TableHead, TableRow } from "@/components/ui/table";

export function Dense() {
  return (
    <Table size="sm">
      <TableCaption>Claims</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Claim</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>CLM-2026-0142</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

Fix: density is `density="compact"`.

### A density value that does not exist

```tsx bad unknown-value
import { Table, TableBody, TableCaption, TableCell, TableHeader, TableHead, TableRow } from "@/components/ui/table";

export function Dense() {
  return (
    <Table density="dense">
      <TableCaption>Claims</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Claim</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>CLM-2026-0142</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

Fix: `density` is `comfortable` or `compact`.

### Guessed selection and sorting props

```tsx bad unknown-prop
import { Table, TableBody, TableCaption, TableCell, TableHeader, TableHead, TableRow } from "@/components/ui/table";

export function Claims() {
  return (
    <Table selectable sortable>
      <TableCaption>Claims</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Claim</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>CLM-2026-0142</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

Fix: selection is useTableSelection with `TableSelectAll` and `TableSelectRow`; sorting is useTableSort with {...sortProps("column")} on each sortable `TableHead`.

### Rows coloured by status

```tsx bad colour-literal
import { Table, TableBody, TableCaption, TableCell, TableHeader, TableHead, TableRow } from "@/components/ui/table";

export function OverdueRow() {
  return (
    <Table>
      <TableCaption>Contributions</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Period</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow className="bg-[#fde8e8]">
          <TableCell>October 2026</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

Fix: add a Status column with `<Badge variant="error">Overdue</Badge>`; rows keep their colours.

### A row menu only on right-click

The linter cannot catch this; review does. A clickable row with a hand-made right-click menu hides the actions from touch and keyboard users and takes Open in new tab away from the link.

```tsx bad
export function ClaimRow({ onMenu }: { onMenu: (x: number, y: number) => void }) {
  return (
    <tr
      onContextMenu={(event) => {
        event.preventDefault();
        onMenu(event.clientX, event.clientY);
      }}
    >
      <td>CLM-2026-0142</td>
    </tr>
  );
}
```

Fix: `<TableRowActions label="claim CLM-2026-0142" contextMenu>` with the items: the more Button stays and the right-click opens the same menu.

### A column width borrowed from a menu (review only)

```tsx bad
import { TableCell } from "@/components/ui/table";

export function Wrong() {
  return (
    <TableCell>
      <span className="grid min-w-menu-min-width whitespace-normal">Phone switched off or out of reach</span>
    </TableCell>
  );
}
```

Fix: `menu-min-width` is the DropdownMenu's minimum; give the column a share of the table on its TableHead (`className="w-1/4"`) and keep `whitespace-normal` on the wrapping text.

### A staff log that scrolls sideways on a phone (review only)

The linter cannot tell whether the columns fit; review does. At 390 an audit log in `scroll` shows When and Person, and What and Details, the columns people opened it for, sit off screen.

```tsx bad
import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function AuditLog() {
  return (
    <Table density="compact" responsive="scroll">
      <TableCaption visuallyHidden>Audit log, newest first</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>When</TableHead>
          <TableHead>Person</TableHead>
          <TableHead>Action</TableHead>
          <TableHead>What</TableHead>
          <TableHead>Details</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody />
    </Table>
  );
}
```

Fix: `responsive="stack"`, so each entry is a card with every column on its own line (rule 11). Sideways scroll is for a wide data grid people compare across columns.

### An icon trio in every row

The linter cannot catch this; review does. Three unlabelled icons per row, one of them red, crowd the table and put delete one slip away.

```tsx bad
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function ClaimIcons() {
  return (
    <div className="flex gap-4">
      <Button variant="ghost" size="sm" iconOnly aria-label="View">
        <Icon name="eye" />
      </Button>
      <Button variant="ghost" size="sm" iconOnly aria-label="Edit">
        <Icon name="edit" />
      </Button>
      <Button variant="destructive" size="sm" iconOnly aria-label="Delete">
        <Icon name="trash" />
      </Button>
    </div>
  );
}
```

Fix: make the claim reference a link, and put the rest in `<TableRowActions label="claim CLM-2026-0142">` with Delete last in its menu, confirmed in a dialog.
