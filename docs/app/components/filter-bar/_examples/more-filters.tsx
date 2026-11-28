"use client";

import * as React from "react";
import { Combobox } from "@/registry/ui/combobox";
import { FilterBar, FilterBarMore, FilterMenu, type ActiveFilter, type FilterOption } from "@/registry/ui/filter-bar";
import { Select, SelectItem } from "@/registry/ui/select";

const STATUSES: FilterOption[] = [
  { value: "declared", label: "Declared" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
];
const DISTRICTS = ["Gasabo", "Kicukiro", "Nyarugenge", "Huye", "Musanze", "Rubavu"].map((d) => ({ value: d, label: d }));
const SIZES = [
  { value: "small", label: "1 to 10 employees" },
  { value: "medium", label: "11 to 100 employees" },
  { value: "large", label: "More than 100 employees" },
];

export function EmployersMoreFilters() {
  const [status, setStatus] = React.useState(["overdue"]);
  const [district, setDistrict] = React.useState("Gasabo");
  const [size, setSize] = React.useState("");

  const active: ActiveFilter[] = [
    ...status.map((v) => ({ key: `status:${v}`, label: `Contributions: ${STATUSES.find((s) => s.value === v)?.label}`, onRemove: () => setStatus((s) => s.filter((x) => x !== v)) })),
    ...(district ? [{ key: "district", label: `District: ${district}`, onRemove: () => setDistrict("") }] : []),
    ...(size ? [{ key: "size", label: `Size: ${SIZES.find((s) => s.value === size)?.label}`, onRemove: () => setSize("") }] : []),
  ];
  const more = (district ? 1 : 0) + (size ? 1 : 0);

  return (
    <FilterBar
      label="Filter employers"
      activeFilters={active}
      onClearAll={() => {
        setStatus([]);
        setDistrict("");
        setSize("");
      }}
    >
      <FilterMenu label="Contributions" options={STATUSES} value={status} onValueChange={setStatus} />
      <FilterBarMore
        count={more}
        onClear={() => {
          setDistrict("");
          setSize("");
        }}
      >
        <Combobox label="District" hideNecessity size="sm" placeholder="Search districts" options={DISTRICTS} value={district} onValueChange={setDistrict} />
        <Select label="Number of employees" hideNecessity size="sm" placeholder="Any size" value={size} onValueChange={setSize}>
          {SIZES.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              {s.label}
            </SelectItem>
          ))}
        </Select>
      </FilterBarMore>
    </FilterBar>
  );
}
