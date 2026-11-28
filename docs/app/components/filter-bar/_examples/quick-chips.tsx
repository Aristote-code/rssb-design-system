"use client";

import * as React from "react";
import { FilterBar } from "@/registry/ui/filter-bar";
import { Tag } from "@/registry/ui/tag";

const QUICK = ["Due this month", "Overdue", "Paid", "Partly paid"];

export function ContributionChips() {
  const [on, setOn] = React.useState<string[]>(["Overdue"]);
  return (
    <FilterBar label="Filter contributions" onClearAll={() => setOn([])} activeCount={on.length}>
      {QUICK.map((q) => (
        <Tag key={q} selected={on.includes(q)} onSelectedChange={(next) => setOn((s) => (next ? [...s, q] : s.filter((x) => x !== q)))}>
          {q}
        </Tag>
      ))}
    </FilterBar>
  );
}
