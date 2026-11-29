"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { Chart } from "@/registry/ui/chart";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/ui/dropdown-menu";
import { PageHeader } from "@/registry/ui/page-header";
import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { TableToolbar } from "@/registry/ui/table-toolbar";

const MONTHS = {
  quarter: [
    { label: "Sep", claims: 1184, paid: 214_300_000 },
    { label: "Oct", claims: 1262, paid: 231_900_000 },
    { label: "Nov", claims: 1310, paid: 244_150_000 },
  ],
  half: [
    { label: "Jun", claims: 1090, paid: 196_400_000 },
    { label: "Jul", claims: 1122, paid: 201_800_000 },
    { label: "Aug", claims: 1151, paid: 207_000_000 },
    { label: "Sep", claims: 1184, paid: 214_300_000 },
    { label: "Oct", claims: 1262, paid: 231_900_000 },
    { label: "Nov", claims: 1310, paid: 244_150_000 },
  ],
};
const rwf = (n: number) => n.toLocaleString("en-US");

/* L2 List for a report: the period is chosen once, in the header (a SegmentedControl, never pages
   of months), then the chart that answers the question and the same numbers as a Table with its
   total, Export and Print in the Table's toolbar. Card and table titles share one style. */
export function ClaimsPaidReport() {
  const [period, setPeriod] = React.useState<"quarter" | "half">("quarter");
  const rows = MONTHS[period];
  const total = rows.reduce((s, r) => s + r.paid, 0);
  return (
    <div className="flex flex-col gap-24">
      <PageHeader
        titleAs="h2"
        title="Medical claims paid"
        description="Claims from health facilities that RSSB paid, by month."
        actions={
          <SegmentedControl aria-label="Period" value={period} onValueChange={(v) => setPeriod(v as "quarter" | "half")}>
            <SegmentedControlItem value="quarter">Last 3 months</SegmentedControlItem>
            <SegmentedControlItem value="half">Last 6 months</SegmentedControlItem>
          </SegmentedControl>
        }
      />
      <Card>
        <CardHeader>
          <CardTitle as="h3" size="lg">Paid each month</CardTitle>
        </CardHeader>
        <Chart
          hideTitle
          title="Medical claims paid each month"
          summary={`RSSB paid between ${rwf(rows[0].paid / 1e6)} and ${rwf(rows[rows.length - 1].paid / 1e6)} million RWF a month, rising every month.`}
          categoryLabel="Month"
          unit="RWF"
          valueFormat="compact"
          size="sm"
          series={[{ key: "paid", label: "Paid" }]}
          data={rows.map((r) => ({ label: r.label, values: { paid: r.paid } }))}
        />
      </Card>
      <Table
        toolbar={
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
        }
      >
        <TableCaption visuallyHidden>Medical claims paid by month</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Month</TableHead>
            <TableHead align="end">Claims paid</TableHead>
            <TableHead align="end">Amount (RWF)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.label}>
              <TableCell primary>{`${r.label} 2026`}</TableCell>
              <TableCell align="end">{rwf(r.claims)}</TableCell>
              <TableCell align="end">{rwf(r.paid)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell primary>Total</TableCell>
            <TableCell align="end">{rwf(rows.reduce((s, r) => s + r.claims, 0))}</TableCell>
            <TableCell align="end">{rwf(total)}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}
