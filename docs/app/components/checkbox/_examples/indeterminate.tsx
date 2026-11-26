"use client";

import * as React from "react";
import { Checkbox } from "@/registry/ui/checkbox";

const months = ["September 2026", "October 2026", "November 2026"];

export function SelectStatements() {
  const [picked, setPicked] = React.useState<string[]>(["October 2026"]);
  const all = picked.length === months.length ? true : picked.length > 0 ? "indeterminate" : false;

  return (
    <div className="grid">
      <Checkbox label="All three statements" checked={all} onCheckedChange={(next) => setPicked(next ? months : [])} />
      <div className="grid ps-32">
        {months.map((month) => (
          <Checkbox
            key={month}
            name="statements"
            value={month}
            label={`Statement for ${month}`}
            checked={picked.includes(month)}
            onCheckedChange={(next) => setPicked((p) => (next ? [...p, month] : p.filter((m) => m !== month)))}
          />
        ))}
      </div>
    </div>
  );
}
