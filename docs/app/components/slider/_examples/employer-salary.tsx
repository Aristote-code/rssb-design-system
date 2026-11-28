"use client";
import * as React from "react";
import { Slider } from "@/registry/ui/slider";

const rwf = (v: number) => `RWF ${v.toLocaleString("en-US")}`;

/* Employer: filter the employee list by gross salary. The list updates when the drag ends. */
export function EmployerSalary() {
  const [range, setRange] = React.useState<[number, number]>([200000, 1200000]);
  const [applied, setApplied] = React.useState(range);
  return (
    <div className="flex flex-col gap-16">
      <Slider label="Gross monthly salary" value={range} onValueChange={(v) => setRange(v as [number, number])} onValueCommit={(v) => setApplied(v as [number, number])} min={0} max={2000000} step={50000} formatValue={rwf} hideNecessity />
      <p role="status" className="m-0 text-caption-regular text-muted">
        Showing employees paid {rwf(applied[0])} to {rwf(applied[1])}
      </p>
    </div>
  );
}
