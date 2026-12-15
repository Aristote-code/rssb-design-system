"use client";

import * as React from "react";
import { FilterBar, FilterBarMore, FilterMenu, type FilterOption } from "@/registry/ui/filter-bar";
import { Select, SelectItem } from "@/registry/ui/select";

const STATUS: FilterOption[] = [
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
  { value: "pending", label: "Pending" },
];
const DISTRICT: FilterOption[] = ["Bugesera", "Burera", "Gakenke", "Gasabo", "Gatsibo", "Gicumbi", "Gisagara", "Huye", "Kamonyi", "Karongi"].map((d) => ({ value: d.toLowerCase(), label: d }));
const PERIOD: FilterOption[] = [
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 3 months" },
];

export function FilterBarCases() {
  const [status, setStatus] = React.useState(["overdue"]);
  const [period, setPeriod] = React.useState<string[]>([]);
  const [size, setSize] = React.useState("");
  const [district, setDistrict] = React.useState<string[]>([]);
  const label = (v: string) => STATUS.find((s) => s.value === v)?.label;
  return (
    <div className="grid gap-32">
      <div data-case="default">
        <FilterBar
          label="Filter contributions"
          activeFilters={[
            ...status.map((v) => ({ key: v, label: `Status: ${label(v)}`, onRemove: () => setStatus((s) => s.filter((x) => x !== v)) })),
            ...period.map((v) => ({ key: `p${v}`, label: `Period: ${v}`, onRemove: () => setPeriod([]) })),
          ]}
          onClearAll={() => {
            setStatus([]);
            setPeriod([]);
            setSize("");
          }}
        >
          <FilterMenu label="Status" options={STATUS} value={status} onValueChange={setStatus} />
          <FilterMenu label="Period" selection="single" options={PERIOD} value={period} onValueChange={setPeriod} />
          <FilterBarMore count={size ? 1 : 0} onClear={() => setSize("")}>
            <Select label="Size" hideNecessity size="sm" placeholder="Any size" value={size} onValueChange={setSize}>
              <SelectItem value="small">Small</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="large">Large</SelectItem>
            </Select>
          </FilterBarMore>
        </FilterBar>
        <output data-testid="state">{JSON.stringify({ status, period, size })}</output>
      </div>
      {/* 10 districts: more than 7 values, so the menu has search. */}
      <div data-case="long">
        <FilterBar label="Filter employers" activeCount={district.length} onClearAll={() => setDistrict([])}>
          <FilterMenu label="District" options={DISTRICT} value={district} onValueChange={setDistrict} />
        </FilterBar>
        <output data-testid="long-state">{JSON.stringify({ district })}</output>
      </div>
    </div>
  );
}
