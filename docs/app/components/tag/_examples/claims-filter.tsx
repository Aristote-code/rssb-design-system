"use client";

import * as React from "react";
import { Tag, TagGroup } from "@/registry/ui/tag";

const STATUSES = ["Submitted", "In review", "Approved", "Paid", "Rejected"];

export function ClaimsStatusFilter() {
  const [on, setOn] = React.useState<string[]>(["Submitted", "In review"]);
  return (
    <section aria-labelledby="claims-filter-title" className="grid gap-12">
      <h4 id="claims-filter-title" className="text-content-bold text-primary">
        Claims
      </h4>
      <TagGroup label="Filter claims by status">
        {STATUSES.map((s) => (
          <Tag key={s} selected={on.includes(s)} onSelectedChange={(next) => setOn((all) => (next ? [...all, s] : all.filter((x) => x !== s)))}>
            {s}
          </Tag>
        ))}
      </TagGroup>
      <p role="status" className="text-caption-regular text-secondary">
        Showing {on.length ? on.join(", ").toLowerCase() : "all"} claims
      </p>
    </section>
  );
}
