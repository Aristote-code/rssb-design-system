"use client";

import * as React from "react";
import { FilterBar, FilterMenu, type FilterOption } from "@/registry/ui/filter-bar";

const FACILITY_TYPES: FilterOption[] = [
  { value: "hospital", label: "Hospital" },
  { value: "health-centre", label: "Health centre" },
  { value: "pharmacy", label: "Pharmacy" },
  { value: "clinic", label: "Private clinic" },
];
const PROVINCES: FilterOption[] = [
  { value: "kigali", label: "City of Kigali" },
  { value: "eastern", label: "Eastern Province" },
  { value: "northern", label: "Northern Province" },
  { value: "southern", label: "Southern Province" },
  { value: "western", label: "Western Province" },
];

export function FacilitiesFiltersOff() {
  const [type, setType] = React.useState<string[]>([]);
  const [province, setProvince] = React.useState<string[]>([]);
  return (
    <FilterBar label="Filter health facilities" activeFilters={[]} onClearAll={() => (setType([]), setProvince([]))}>
      <FilterMenu label="Type" options={FACILITY_TYPES} value={type} onValueChange={setType} />
      <FilterMenu label="Province" options={PROVINCES} value={province} onValueChange={setProvince} />
    </FilterBar>
  );
}
