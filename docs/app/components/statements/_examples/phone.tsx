"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { PageHeader } from "@/registry/ui/page-header";
import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const YEARS: Record<string, { month: string; employer: string; paid: number }[]> = {
  "2026": [
    { month: "November", employer: "Umucyo Builders Ltd", paid: 43_200 },
    { month: "October", employer: "Umucyo Builders Ltd", paid: 43_200 },
    { month: "September", employer: "Umucyo Builders Ltd", paid: 39_000 },
  ],
  "2025": [
    { month: "December", employer: "Kigali Cement Works", paid: 36_000 },
    { month: "November", employer: "Kigali Cement Works", paid: 36_000 },
  ],
};

/* L2 on a phone: a member's pension statement. The year is a full-width SegmentedControl (periods,
   not pages), the totals first, the months as a stacked Table, and the download for the year. */
export function MemberStatementPhone() {
  const [year, setYear] = React.useState("2026");
  const rows = YEARS[year];
  return (
    <div className="flex flex-col gap-24">
      <PageHeader titleAs="h2" title="Your pension statement" description="Contributions your employers paid for you." />
      <SegmentedControl aria-label="Year" value={year} onValueChange={setYear} className="w-full">
        <SegmentedControlItem value="2026">2026</SegmentedControlItem>
        <SegmentedControlItem value="2025">2025</SegmentedControlItem>
      </SegmentedControl>
      <DescriptionList aria-label={`Totals for ${year}`}>
        <DescriptionItem label={`Paid in ${year}`} amount={rows.reduce((s, r) => s + r.paid, 0)} />
        <DescriptionItem label="Months of contributions, all years">84</DescriptionItem>
      </DescriptionList>
      <Table responsive="stack">
        <TableCaption visuallyHidden>{`Contributions in ${year}`}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Month</TableHead>
            <TableHead>Employer</TableHead>
            <TableHead align="end">Paid (RWF)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.month}>
              <TableCell primary>{`${r.month} ${year}`}</TableCell>
              <TableCell>{r.employer}</TableCell>
              <TableCell align="end">{r.paid.toLocaleString("en-US")}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Button variant="outline" leadingIcon="document-download" className="w-full">{`Download ${year} statement (PDF)`}</Button>
    </div>
  );
}
