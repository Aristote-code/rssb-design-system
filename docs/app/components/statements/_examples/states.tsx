"use client";

import { NoAccessIllustration, NoStatementsIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { Chart } from "@/registry/ui/chart";
import { EmptyState } from "@/registry/ui/empty-state";
import { PrintDocument } from "@/registry/ui/print-document";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

/* Loading: the Chart's own loading state keeps its frame and its name. */
export function ReportLoading() {
  return <Chart state="loading" title="Medical claims paid each month" summary="Loading" categoryLabel="Month" series={[{ key: "paid", label: "Paid" }]} data={[]} size="sm" />;
}

/* Nothing in the period: say what the statement will show and when. */
export function StatementEmpty() {
  return <EmptyState media={<NoStatementsIllustration />} title="No contributions in 2024" description="Your statement shows a month once an employer declares and pays it." />;
}

/* Staff without access to the report. */
export function ReportNoAccess() {
  return (
    <EmptyState
      media={<NoAccessIllustration />}
      title="You cannot see this report"
      description="Financial reports are for the finance and audit teams. Ask your team leader for access."
      actions={<Button variant="secondary">Back to reports</Button>}
    />
  );
}

/* The printed statement: the Print document pattern, with the reference that proves it. */
export function StatementPrinted() {
  return (
    <PrintDocument title="Pension statement 2026" reference="STM-2026-10233419K" issued="29 November 2026" organisation={["Rwanda Social Security Board", "KN 3 Ave, Kigali"]}>
      <DescriptionList aria-label="Statement summary">
        <DescriptionItem label="Member">Niyonsaba Jean Paul, 10233419K</DescriptionItem>
        <DescriptionItem label="Paid in 2026" amount={125400} />
      </DescriptionList>
    </PrintDocument>
  );
}
