"use client";

import * as React from "react";
import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

const PEOPLE: Record<string, string[]> = {
  active: ["Aline Uwase", "Eric Mugisha", "Claudine Mukamana"],
  leave: ["Grace Ingabire, maternity leave until 12 January"],
  left: ["Patrick Niyonzima, left on 30 September"],
};

export function EmployeeList() {
  const [status, setStatus] = React.useState("active");
  return (
    <div className="grid gap-16">
      <SegmentedControl aria-label="Employees" value={status} onValueChange={setStatus}>
        <SegmentedControlItem value="active">Active</SegmentedControlItem>
        <SegmentedControlItem value="leave">On leave</SegmentedControlItem>
        <SegmentedControlItem value="left">Left</SegmentedControlItem>
      </SegmentedControl>
      <ul className="m-0 grid list-none gap-8 p-0">
        {PEOPLE[status].map((p) => (
          <li key={p} className="text-primary">
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}
