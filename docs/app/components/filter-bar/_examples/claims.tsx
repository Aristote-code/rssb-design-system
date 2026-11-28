"use client";

import * as React from "react";
import { FilterBar, FilterMenu, type ActiveFilter, type FilterOption } from "@/registry/ui/filter-bar";

const STATUSES: FilterOption[] = [
  { value: "pending", label: "Pending" },
  { value: "in-review", label: "In review" },
  { value: "changes", label: "Changes requested" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "paid", label: "Paid" },
];
const BENEFITS: FilterOption[] = [
  { value: "old-age", label: "Old age pension" },
  { value: "invalidity", label: "Invalidity pension" },
  { value: "survivor", label: "Survivor's pension" },
  { value: "hazard", label: "Occupational hazard" },
  { value: "maternity", label: "Maternity leave" },
];
const PERIODS: FilterOption[] = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 3 months" },
  { value: "365", label: "Last 12 months" },
];

const labelOf = (list: FilterOption[], v: string) => list.find((o) => o.value === v)?.label ?? v;

export function ClaimsFilters() {
  const [status, setStatus] = React.useState(["in-review", "changes"]);
  const [benefit, setBenefit] = React.useState<string[]>([]);
  const [period, setPeriod] = React.useState(["30"]);

  const active: ActiveFilter[] = [
    ...status.map((v) => ({ key: `status:${v}`, label: `Status: ${labelOf(STATUSES, v)}`, onRemove: () => setStatus((s) => s.filter((x) => x !== v)) })),
    ...benefit.map((v) => ({ key: `benefit:${v}`, label: `Benefit: ${labelOf(BENEFITS, v)}`, onRemove: () => setBenefit((s) => s.filter((x) => x !== v)) })),
    ...period.map((v) => ({ key: `period:${v}`, label: `Submitted: ${labelOf(PERIODS, v)}`, onRemove: () => setPeriod([]) })),
  ];

  return (
    <FilterBar
      label="Filter claims"
      activeFilters={active}
      onClearAll={() => {
        setStatus([]);
        setBenefit([]);
        setPeriod([]);
      }}
    >
      <FilterMenu label="Status" options={STATUSES} value={status} onValueChange={setStatus} />
      <FilterMenu label="Benefit" options={BENEFITS} value={benefit} onValueChange={setBenefit} />
      <FilterMenu label="Submitted" selection="single" options={PERIODS} value={period} onValueChange={setPeriod} />
    </FilterBar>
  );
}
