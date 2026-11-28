"use client";

import * as React from "react";
import { Tag, TagGroup } from "@/registry/ui/tag";

export function StatementYears() {
  const [year, setYear] = React.useState("2026");
  return (
    <TagGroup label="Statement year">
      {["2026", "2025", "2024", "2023"].map((y) => (
        <Tag key={y} selected={year === y} onSelectedChange={() => setYear(y)}>
          {y}
        </Tag>
      ))}
    </TagGroup>
  );
}
