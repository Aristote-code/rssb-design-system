"use client";
import { NoResultsIllustration } from "@/registry/illustrations";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

type Filter = "month" | "status";

const PAYMENTS = [
  { ref: "CP-2025-03-0418", month: "March 2025", status: "Paid", amount: "RWF 1,245,600" },
  { ref: "CP-2025-02-0377", month: "February 2025", status: "Pending", amount: "RWF 1,198,400" },
  { ref: "CP-2025-01-0352", month: "January 2025", status: "Paid", amount: "RWF 1,198,400" },
];

const LABEL: Record<Filter, string> = { month: "March 2025", status: "Pending" };

export function ContributionFilters() {
  const [active, setActive] = React.useState<Filter[]>(["month", "status"]);
  const shown = PAYMENTS.filter((p) => (!active.includes("month") || p.month === LABEL.month) && (!active.includes("status") || p.status === LABEL.status));

  return (
    <div className="grid gap-16">
      <div className="flex flex-wrap items-baseline justify-between gap-8 border-b border-default pb-12">
        <h2 className="text-highlight-medium text-primary">Contribution payments</h2>
        <p className="text-caption-medium text-secondary">Filters: {active.length ? active.map((f) => LABEL[f]).join(", ") : "none"}</p>
      </div>
      <p role="status" className="sr-only">
        {shown.length === 0 ? "No payments match these filters" : shown.length === 1 ? "1 payment" : `${shown.length} payments`}
      </p>
      {shown.length === 0 ? (
        <EmptyState media={<NoResultsIllustration />}
          variant="no-results"
          title="No payments match these filters"
          description="There is no pending payment for March 2025. Remove a filter to see more."
          actions={active.map((f) => (
            <Button key={f} variant="outline" leadingIcon="close" onClick={() => setActive((a) => a.filter((x) => x !== f))}>
              Remove {LABEL[f]}
            </Button>
          ))}
        />
      ) : (
        <ul className="grid">
          {shown.map((p) => (
            <li key={p.ref} className="flex flex-wrap items-baseline justify-between gap-8 border-b border-default py-12">
              <span className="grid">
                <span className="text-content-accent text-primary">{p.month}</span>
                <span className="text-caption-regular text-secondary">
                  {p.ref} · {p.status}
                </span>
              </span>
              <span className="text-content-regular text-primary">{p.amount}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
