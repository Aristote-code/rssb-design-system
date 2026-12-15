# List page: rules for agents

A pattern, not a component: the screen for finding, sorting and opening many records of one kind (a work queue, claims, contributions, employees). It uses layout **L2 List or queue** ([Page layouts](../docs/app/components/page-layouts/page.tsx)) inside the [App shell](app-shell.md), and is built only from [PageHeader](page-header.md), [Grid](grid.md), [StatCard](stat-card.md) tiles, [Table](table.md) with [TableToolbar](table-toolbar.md), the [Selection bar](selection-bar.md), [SearchField](search-field.md), [FilterMenu](filter-bar.md), [Badge](badge.md), [Pagination](pagination.md), [EmptyState](empty-state.md) and, for a short list a person manages, [ListRowCard](list-row-card.md). Live page: `/components/list-page`.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't end a list that can pass one page without Pagination (or load more) under the rows, with the summary of how many there are. A dashboard's recent records (up to five rows with View all in the table's toolbar) are a preview of the list, not the list: no Pagination. | render | `pattern/list-no-pagination` |
| Don't leave a header row over an empty body: nothing yet, no results and errors each show an EmptyState inside TableEmpty. | render | `pattern/list-no-empty-state` |
| Don't mark status with colour alone (red text, a bare dot, a tinted row): the Status column is a Badge with its word. | lint | `pattern/list-status-colour-only` |
| Don't make the whole row clickable (`onClick` on a TableRow or a cell): the record's reference or name in the first cell is the link. | lint | `pattern/list-clickable-row` |
| Don't put a second primary Button on the page: the one at the end of the Table's toolbar row is the one; other toolbar actions are outline, ghost or in a menu. | lint | `pattern/list-one-primary` |
| Don't draw records people compare by column as cards: that is a Table. ListRowCards are for a short list (up to about ten) a person manages. | review | `pattern/list-cards-for-columns` |
| Don't hand-build the list with a raw table, input or a styled div grid: Table, TableToolbar, SearchField and FilterMenu. | lint | `pattern/list-raw-table` |
| Don't mix control sizes in the toolbar: the SearchField, FilterMenus and Buttons there are all `sm`. | lint | `pattern/list-toolbar-size` |
| Don't put search or filters in the PageHeader or a side panel of their own: they sit in the Table's toolbar, two to four filters, the rest in FilterBarMore. | review | `pattern/list-filters-outside-toolbar` |
| Don't leave the Table without a TableCaption (visually hidden when the toolbar title says it). | lint | `pattern/list-no-caption` |
| Don't fill rows with eye, pencil and bin icons: rows hold no actions. The reference link opens the record, which holds them; ticked rows act through the Selection bar, delete last, confirmed in an alertdialog. | lint | `pattern/list-icon-row-actions` |
| Don't add an actions column (a View or Review Button, a more menu) to the rows: a row opens its record by the link in its primary cell, and ticked rows act through the Selection bar at the bottom of the window. | review | `pattern/list-actions-column` |
| Don't clear or hide the search words and filters when nothing matches: they stay above the no-results state, with a way to clear them. | render | `pattern/list-lost-query` |
| Don't lay out the figures with your own `grid-cols-3`: a Grid of StatCard tiles goes to one column on phones. | lint | `pattern/list-grid-cols` |

## Do's

- Name the page by the records, plural ("Pension applications"), the same words as the navigation item.
- Show figures only when they lead to a filtered list people act on; three at most, as StatCard tiles.
- Sort newest or most urgent first, and say so in the description.
- Compact density (`density="compact"`) for staff queues and logs, comfortable (the default) for member and employer lists.
- Keep the search, filters and header on screen in every state.

## Anatomy

1. **PageHeader**: the records' name as the `h1`, for screen readers only (`<PageHeader title="Claims" hideTitle />`): the menu already says where the person is, so the page starts with its figures or its table. No sentence; the page's actions go at the end of the Table's toolbar row, one primary.
2. **Grid of StatCard tiles** (optional): up to three counts that matter to this list. Not on member lists.
3. **Table with TableToolbar**: the title and count at the start of one row, a SearchField `sm` and two to four FilterMenus at its end. `density="compact"` on a staff queue or log, the default comfortable on a member or employer list. The reference in the first column is a cell Link (the Link's `cell` variant) that opens the record, in a Drawer or on its page: the record holds the row's actions. No actions column.
4. **TableCaption and TableHeader**: a caption naming the list; headers of one or two words with the unit.
5. **Rows**: the reference link in the primary cell, one fact per cell, the status Badge. With selection, a row Checkbox first.
6. **Selection bar** (with selection): after the Table, it floats at the bottom of the window while rows are ticked, with the count, Clear selection and the actions for them (Assign, Export), a destructive one last.
7. **Footer**: PaginationSummary and Pagination (load more only on member phones).
8. **States**: TableLoading, and TableEmpty with an EmptyState, inside the Table so the frame stays.

## States

| State | What the screen shows |
|---|---|
| Loading | TableLoading rows under the kept header and toolbar, after the Skeleton delay. |
| Empty | Nothing yet: an EmptyState `sm` with the drawing for the records (NoClaimsIllustration, NoEmployeesIllustration) in TableEmpty, and the first action when the person can start. |
| No results | `<EmptyState variant="no-results">` naming the search and filters, with Clear; the search words and filters stay. A status region announces the count. |
| Error | `<EmptyState variant="error">` with CouldNotLoadIllustration and Try again; never "No claims" for a failed load. |
| Permission denied | `<ErrorPage kind="forbidden" inShell>` with a way on. A row they cannot open stays listed without its link and says why. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | Side navigation beside the page; figures three across; every column shows. |
| 640 to 1023 | Side navigation in the drawer (staff, employer) or Bottom navigation (member); the toolbar wraps its filters under the search. |
| Below 640 | Figures in one column; the toolbar's tools and its action wrap under the table's title. The Table stacks its rows as cards below 768 (`responsive="stack"`) whenever its columns do not fit, staff queues and logs as well as member lists: scrolling sideways hides the columns people came for (an audit log's What and Details at 390). The Selection bar spans the width at the bottom, above the Bottom navigation. Only a wide data grid people compare across columns (a reconciliation) keeps the columns and scrolls sideways inside its region. |

## Writing

- Title: the records, plural, sentence case ("Pension applications", not "Applications Management").
- Headers one or two words with the unit ("Amount (RWF)", "Received"). Status words from the case statuses ("In review", "Changes requested").
- Count with the noun ("128 applications"). Empty titles say what is not here ("No claims yet"), never "No data".
- Kinyarwanda and French run about a third longer: headers and Badges wrap, never truncate or fix a width.

## Accessibility

- The Table has a caption; sortable headers announce the sort; the Selection bar announces the selected count, and Escape on a row Checkbox clears it.
- Each row's link is named by the record (its reference).
- Selection checkboxes are named for their row ("Select application PA-2026-1042").
- After a search or filter, a polite status region says how many match; focus stays in the search.
- Pagination is a named navigation ("Applications pages").

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "build the claims queue" | Staff list page: PageHeader, StatCard tiles, Table with search, Status and Benefit filters, a Selection bar with Assign, Pagination. |
| "show all pension applications" | The staff queue. To work through them one by one with the details beside the list, use [Master-detail](master-detail.md). |
| "list of employees for an employer" | Employer list page: PageHeader with Add employees, Table (comfortable) with search and a Status filter. |
| "contributions history table" | List page of contributions by month, amounts aligned to the end, with a Period filter. A printable statement is [Print document](print-document.md). |
| "show my claims" | Member list page on a phone: ListRowCards with status Badges; EmptyState with NoClaimsIllustration when there are none. |
| "unassigned cases with filters" | Staff list page with selection and Assign in the Selection bar; the filters in the TableToolbar. |

## Good examples

### Staff queue

```tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { SelectionBar } from "@/components/ui/selection-bar";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableSelectAll, TableSelectRow, useTableSelection } from "@/components/ui/table";
import { TableToolbar, TableToolbarActions } from "@/components/ui/table-toolbar";

const APPLICATIONS = [
  { id: "PA-2026-1042", applicant: "Uwase Aline", received: "26 Nov 2026", status: "Pending" },
  { id: "PA-2026-1039", applicant: "Niyonzima Jean", received: "24 Nov 2026", status: "In review" },
];

export function PensionApplications({ onAssign }: { onAssign: (ids: string[]) => void }) {
  const selection = useTableSelection(APPLICATIONS.map((a) => a.id));
  return (
    <div className="flex flex-col gap-24">
      <PageHeader title="Pension applications" hideTitle />
      <Table
        density="compact"
        responsive="stack"
        toolbar={
          <TableToolbar label="Pension applications" title="Applications" count="128 applications">
            <SearchField size="sm" landmark={false} label="Search applications" placeholder="Application number or name" />
            <TableToolbarActions>
              <Button size="sm" leadingIcon="add">New application</Button>
            </TableToolbarActions>
          </TableToolbar>
        }
        footer={<Pagination page={1} pageCount={26} getHref={(p) => `?page=${p}`} label="Applications pages" />}
      >
        <TableCaption visuallyHidden>Pension applications</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>
              <TableSelectAll selection={selection} label="applications" />
            </TableHead>
            <TableHead>Application</TableHead>
            <TableHead>Applicant</TableHead>
            <TableHead align="end">Received</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {APPLICATIONS.map((a) => (
            <TableRow key={a.id} selected={selection.isSelected(a.id)}>
              <TableCell>
                <TableSelectRow selection={selection} value={a.id} label={`application ${a.id}`} />
              </TableCell>
              <TableCell primary>
                {/* Opens the application, which holds Review and its other actions. */}
                <Link variant="cell" href={`/applications/${a.id}`}>{a.id}</Link>
              </TableCell>
              <TableCell>{a.applicant}</TableCell>
              <TableCell align="end">{a.received}</TableCell>
              <TableCell>
                <Badge variant={a.status === "Pending" ? "neutral" : "primary"}>{a.status}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <SelectionBar
        label="Selected applications"
        count={selection.count}
        onClear={selection.clear}
        actions={[{ id: "assign", label: "Assign to me", icon: "user-add", onSelect: () => onAssign([...selection.selected]) }]}
      />
    </div>
  );
}
```

### Member claims on a phone

```tsx
import { Badge } from "@/components/ui/badge";
import { ListRowCard, ListRowCardGroup } from "@/components/ui/list-row-card";
import { PageHeader } from "@/components/ui/page-header";

export function MyClaims() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader title="Claims" hideTitle />
      <ListRowCardGroup aria-label="Your claims">
        <ListRowCard href="/claims/CLM-2026-0142" icon="receipt-text" title="Maternity leave" description="CLM-2026-0142 · Sent 12 Nov 2026" badge={<Badge variant="warning">Changes requested</Badge>} />
      </ListRowCardGroup>
    </div>
  );
}
```

### No results, the search kept

```tsx
import { NoResultsIllustration } from "@/components/illustrations";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TableEmpty } from "@/components/ui/table";

export function NoMatchingClaims({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <TableEmpty>
      <EmptyState size="sm" variant="no-results" media={<NoResultsIllustration />} title={`No claims match "${query}"`} description="Check the spelling, or clear the search." actions={<Button variant="secondary" onClick={onClear}>Clear search</Button>} />
    </TableEmpty>
  );
}
```

### Could not load

```tsx
import { CouldNotLoadIllustration } from "@/components/illustrations";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TableEmpty } from "@/components/ui/table";

export function ClaimsError({ onRetry }: { onRetry: () => void }) {
  return (
    <TableEmpty>
      <EmptyState size="sm" variant="error" media={<CouldNotLoadIllustration />} title="Claims could not load" description="Your claims are safe. Check your connection and try again." actions={<Button variant="secondary" leadingIcon="refresh" onClick={onRetry}>Try again</Button>} />
    </TableEmpty>
  );
}
```

## Bad examples, with the fix

### A hand-built table with status by colour

```tsx bad raw-element colour-literal
export function Claims() {
  return (
    <>
    <input placeholder="Search claims" />
    <table>
      <tbody>
        <tr onClick={() => {}}>
          <td>CLM-2026-0142</td>
          <td style={{ color: "#d92d20" }}>Rejected</td>
        </tr>
      </tbody>
    </table>
    </>
  );
}
```

Fix: a SearchField in the TableToolbar, a Table with a TableCaption, the reference as the link in the primary cell, the status as `<Badge variant="error">Rejected</Badge>` (`pattern/list-raw-table`, `pattern/list-clickable-row`, `pattern/list-status-colour-only`).

### An actions column (review only)

```tsx bad
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";

export function Rows() {
  return (
    <>
      <TableRow>
        <TableCell>PA-2026-1042</TableCell>
        <TableCell align="end"><Button variant="outline" size="sm">Review</Button></TableCell>
      </TableRow>
      <TableRow>
        <TableCell>PA-2026-1036</TableCell>
        <TableCell align="end"><Button variant="ghost" size="sm">View</Button></TableCell>
      </TableRow>
    </>
  );
}
```

Fix: no actions column. The reference in the primary cell is the link that opens the application, which holds Review; to act on several, tick them and use the Selection bar (`pattern/list-actions-column`).

### 240 contributions as cards (review only)

```tsx bad
import { ListRowCard, ListRowCardGroup } from "@/components/ui/list-row-card";

export function Contributions({ months }: { months: { id: string; label: string; amount: string }[] }) {
  return (
    <ListRowCardGroup aria-label="Contributions">
      {months.map((m) => (
        <ListRowCard key={m.id} title={m.label} value={m.amount} />
      ))}
    </ListRowCardGroup>
  );
}
```

Fix: records people compare down a column, many of them, are a Table with amounts aligned to the end and Pagination (`pattern/list-cards-for-columns`, `pattern/list-no-pagination`).
