"use client";

import * as React from "react";
import { Tag, TagGroup } from "@/registry/ui/tag";

const STATUSES = ["In review", "Approved", "Paid", "Rejected"];

export function StatusFilterChips() {
  const [on, setOn] = React.useState<string[]>(["In review"]);
  const toggle = (s: string) => (next: boolean) => setOn((all) => (next ? [...all, s] : all.filter((x) => x !== s)));
  return (
    <TagGroup label="Filter claims by status">
      {STATUSES.map((s) => (
        <Tag key={s} selected={on.includes(s)} onSelectedChange={toggle(s)}>
          {s}
        </Tag>
      ))}
    </TagGroup>
  );
}
