# Statements and reports: rules for agents

A pattern, not a component: numbers over a period that people read, export and print (a member's pension statement, an employer's contribution history, a staff report). It uses layout **L2 List or queue** ([Page layouts](../docs/app/components/page-layouts/page.tsx)) inside the [App shell](app-shell.md), built from [PageHeader](page-header.md) with a [SegmentedControl](segmented-control.md) for the period, a [Card](card.md) with a [Chart](chart.md), a [Table](table.md) with its [TableToolbar](table-toolbar.md) (Export as a [DropdownMenu](dropdown-menu.md), Print), a [DescriptionList](description-list.md) of totals on a phone, and the [PrintDocument](print-document.md). Live page: `/components/statements`.

**The decisions this page settles:** a period is chosen once (SegmentedControl or DateRangePicker), never paged; the chart always has the same numbers in a Table with a total; Export and Print belong to the Table's toolbar; Print opens the Print document; titles in one view share one style (a CardTitle beside a TableToolbar title is `size="lg"`); members get totals, not charts.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't page through months or years with Pagination: a period is a SegmentedControl (up to five choices) or a DateRangePicker; Pagination is for rows. | lint | `pattern/statement-paginated-periods` |
| Don't show a chart without the numbers: the same figures are in a Table under it (and in the Chart's own table view). | review | `pattern/statement-chart-only` |
| Don't draw a Chart without `title` and `summary`: the summary says in one sentence what the chart shows for the period chosen. | lint | `pattern/statement-chart-unnamed` |
| Don't leave the reader to add up: a TableFooter row (or a DescriptionList on a phone) gives the total for the period. | review | `pattern/statement-no-total` |
| Don't put Export or Print in the Top bar or the side navigation: they belong to the Table they export, in its toolbar. | review | `pattern/statement-export-in-topbar` |
| Don't export without saying the format: the menu or the button names it (Spreadsheet (CSV), PDF). | review | `pattern/statement-export-formats-hidden` |
| Don't print the screen with its navigation: Print opens the Print document (RSSB header, reference, issued date, QR code). | review | `pattern/statement-print-screen` |
| Don't align amounts to the start: number columns use `align="end"` on the TableHead and every TableCell, with the currency in the heading. | lint | `pattern/statement-amounts-left` |
| Don't mix title sizes in one view: when a TableToolbar title (feature-bold) sits beside a Card, the CardTitle is `size="lg"` too. | render | `pattern/statement-mixed-titles` |
| Don't leave the period out of the numbers: the caption, the chart summary and the download name say which period they are for. | review | `pattern/statement-period-unclear` |
| Don't give members a chart where one total says it: a DescriptionList of totals, then the months. | review | `pattern/statement-chart-on-phone` |
| Don't load the report behind one page spinner: the Chart shows its loading state and the Table its Skeleton rows. | render | `pattern/statement-spinner-page` |

## Do's

- Default to the period people ask about most (this year for members, last month for staff).
- Keep the period when the person exports or prints: the file is what the screen shows.
- Name downloads with the period: "Download 2026 statement (PDF)".
- Put the reference and the issued date on a printed statement, so it can be checked.
- Explain a gap in the months (no employer that month) in the row, not with an empty cell.

## Anatomy

1. **PageHeader**: The title, what the numbers are, and the period as a SegmentedControl in actions (full width under it on a phone).
2. **Card with Chart (staff)**: CardTitle (lg when a TableToolbar title is in the view), the Chart with title, summary and unit.
3. **DescriptionList (member)**: The totals for the period, first.
4. **Table with TableToolbar**: The same numbers by row, amounts aligned to the end, a TableFooter total; Export (DropdownMenu of formats) and Print in the toolbar. Stacks on a phone.
5. **Button (download)**: On a phone, the period's PDF at the end, full width.
6. **PrintDocument**: What Print opens: the RSSB header, the reference, the issued date and the numbers.

## States

| State | What the screen shows |
|---|---|
| Loading | The Chart's loading state with its name, and Skeleton rows in the Table. |
| Empty | Nothing in the period: an EmptyState with NoStatementsIllustration saying what will appear and when. |
| No results | A filter (an employer, a facility) that matches nothing: the Table's no-results row with the filter kept and Clear filters. |
| Error | The numbers could not load: the Chart and the Table each say so with Try again; the rest of the page stays. |
| Permission denied | A report someone may not see: an EmptyState with NoAccessIllustration and who to ask. |
| Printed | The PrintDocument with the reference and the issued date. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | The period in the header's actions; the chart Card above the Table, both full width. |
| 640 to 1023 | The period wraps under the title; the Table scrolls sideways if it has many columns. |
| Below 640 | The period full width; totals first; the Table stacks; Export becomes the download Button at the end. |

## Writing

- Titles say what the numbers are: "Medical claims paid", "Your pension statement".
- Period choices are the periods people say: "Last 3 months", "2026".
- Column headings carry the unit: "Amount (RWF)".
- The chart summary is a sentence with the trend: "rising every month".
- Kinyarwanda and French month names are longer: SegmentedControl items wrap to two lines rather than truncate.

## Accessibility

- The SegmentedControl has a name (Period, Year); a change of period is announced by the updated caption and summary.
- The Chart has a title and a summary, and a table view with the same numbers.
- The Table has a caption with the period; the total is in a TableFooter row.
- Export is a menu Button that says it opens a menu; each format is a menu item.

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "download my statement" | Statements and reports: the year as a SegmentedControl, totals, the months, Download (PDF); Print opens the Print document. |
| "report page with filters and export" | Statements and reports: the period in the header, Chart in a Card, the Table with Export and Print in its toolbar. |
| "employer contribution history" | Statements and reports: months as rows with declared and paid amounts, a total, Export. |
| "monthly claims analytics for managers" | Statements and reports with the chart that answers the question and the same numbers in the Table. |
| "print a pension statement" | The Printed state: PrintDocument with the reference, the issued date and the QR code. |

## Good examples

### The period in the header

```tsx
import { PageHeader } from "@/components/ui/page-header";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

export function ReportHeader({ period, onPeriodChange }: { period: string; onPeriodChange: (p: string) => void }) {
  return (
    <PageHeader
      title="Medical claims paid"
      description="Claims from health facilities that RSSB paid, by month."
      actions={
        <SegmentedControl aria-label="Period" value={period} onValueChange={onPeriodChange}>
          <SegmentedControlItem value="quarter">Last 3 months</SegmentedControlItem>
          <SegmentedControlItem value="half">Last 6 months</SegmentedControlItem>
        </SegmentedControl>
      }
    />
  );
}
```

### The chart in a Card, titled like the Table beside it

```tsx
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Chart } from "@/components/ui/chart";

export function PaidChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h3" size="lg">Paid each month</CardTitle>
      </CardHeader>
      <Chart
        hideTitle
        title="Medical claims paid each month"
        summary="RSSB paid between 214 and 244 million RWF a month, rising every month."
        categoryLabel="Month"
        unit="RWF"
        valueFormat="compact"
        size="sm"
        series={[{ key: "paid", label: "Paid" }]}
        data={[{ label: "Sep", values: { paid: 214300000 } }, { label: "Oct", values: { paid: 231900000 } }, { label: "Nov", values: { paid: 244150000 } }]}
      />
    </Card>
  );
}
```

### Export and Print in the Table's toolbar

```tsx
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { TableToolbar } from "@/components/ui/table-toolbar";

export function ReportToolbar() {
  return (
    <TableToolbar label="Claims paid by month" title="By month" titleAs="h3">
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button size="sm" variant="outline" leadingIcon="export" trailingIcon="chevron-down">Export</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem leadingIcon="document-download">Spreadsheet (CSV)</DropdownMenuItem>
          <DropdownMenuItem leadingIcon="document-download">PDF</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button size="sm" variant="outline" leadingIcon="printer">Print</Button>
    </TableToolbar>
  );
}
```

### A member's totals and the year's PDF

```tsx
import { Button } from "@/components/ui/button";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";

export function StatementTotals() {
  return (
    <div className="flex flex-col gap-24">
      <DescriptionList aria-label="Totals for 2026">
        <DescriptionItem label="Paid in 2026" amount={125400} />
        <DescriptionItem label="Months of contributions, all years">84</DescriptionItem>
      </DescriptionList>
      <Button variant="outline" leadingIcon="document-download" className="w-full">Download 2026 statement (PDF)</Button>
    </div>
  );
}
```

## Bad examples, with the fix

### Months paged with Pagination, a chart with no name

```tsx bad unknown-prop
import { Chart } from "@/components/ui/chart";
import { Pagination } from "@/components/ui/pagination";

export function Wrong() {
  return (
    <>
      <Chart data={[]} series={[]} />
      <Pagination page={11} totalPages={12} label="Month" />
    </>
  );
}
```

Fix: the period is a SegmentedControl in the header; the Chart has its title, summary and category label (`pattern/statement-paginated-periods`, `pattern/statement-chart-unnamed`).

### Amounts aligned to the start (review only)

```tsx bad
import { TableCell } from "@/components/ui/table";

export function Amount() {
  return <TableCell>214,300,000</TableCell>;
}
```

Fix: `align="end"` on the amount's TableHead and every TableCell, with the currency in the heading (`pattern/statement-amounts-left`).
