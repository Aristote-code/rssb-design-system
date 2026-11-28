"use client";

import * as React from "react";
import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

const DATA: Record<string, [string, string][]> = {
  month: [
    ["September 2026", "RWF 107,000"],
    ["October 2026", "RWF 107,000"],
    ["November 2026", "RWF 112,400"],
  ],
  year: [
    ["2024", "RWF 1,296,000"],
    ["2025", "RWF 1,392,000"],
    ["2026", "RWF 1,284,000"],
  ],
};

export function ContributionsChart() {
  const [period, setPeriod] = React.useState("month");
  return (
    <section className="grid gap-16" aria-labelledby="contrib-title">
      <div className="flex flex-wrap items-center justify-between gap-12">
        <h3 id="contrib-title" className="m-0 text-feature-bold text-primary">
          Your contributions
        </h3>
        <SegmentedControl aria-label="Show contributions by" value={period} onValueChange={setPeriod}>
          <SegmentedControlItem value="month">Month</SegmentedControlItem>
          <SegmentedControlItem value="year">Year</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <ul className="m-0 grid list-none gap-8 p-0">
        {DATA[period].map(([label, amount]) => (
          <li key={label} className="flex justify-between gap-16 border-0 border-b border-solid border-default pb-8">
            <span className="text-secondary">{label}</span>
            <span className="text-primary">{amount}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
