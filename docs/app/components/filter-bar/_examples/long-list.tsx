"use client";

import * as React from "react";
import { FilterBar, FilterMenu, type ActiveFilter, type FilterOption } from "@/registry/ui/filter-bar";

const DISTRICTS: FilterOption[] = [
  "Bugesera", "Burera", "Gakenke", "Gasabo", "Gatsibo", "Gicumbi", "Gisagara", "Huye", "Kamonyi", "Karongi",
  "Kayonza", "Kicukiro", "Kirehe", "Muhanga", "Musanze", "Ngoma", "Ngororero", "Nyabihu", "Nyagatare", "Nyamagabe",
  "Nyamasheke", "Nyanza", "Nyarugenge", "Nyaruguru", "Rubavu", "Ruhango", "Rulindo", "Rusizi", "Rutsiro", "Rwamagana",
].map((d) => ({ value: d.toLowerCase(), label: d }));
const SECTORS: FilterOption[] = [
  { value: "public", label: "Public" },
  { value: "private", label: "Private" },
  { value: "ngo", label: "Non-profit" },
];

const labelOf = (list: FilterOption[], v: string) => list.find((o) => o.value === v)?.label ?? v;

export function EmployerDistrictFilters() {
  const [district, setDistrict] = React.useState<string[]>(["gasabo"]);
  const [sector, setSector] = React.useState<string[]>([]);
  const active: ActiveFilter[] = [
    ...district.map((v) => ({ key: `district:${v}`, label: `District: ${labelOf(DISTRICTS, v)}`, onRemove: () => setDistrict((s) => s.filter((x) => x !== v)) })),
    ...sector.map((v) => ({ key: `sector:${v}`, label: `Sector: ${labelOf(SECTORS, v)}`, onRemove: () => setSector((s) => s.filter((x) => x !== v)) })),
  ];
  return (
    <FilterBar
      label="Filter employers"
      activeFilters={active}
      onClearAll={() => {
        setDistrict([]);
        setSector([]);
      }}
    >
      {/* 30 districts: the menu pins "Search district" at its top. 3 sectors: no search. */}
      <FilterMenu label="District" options={DISTRICTS} value={district} onValueChange={setDistrict} />
      <FilterMenu label="Sector" options={SECTORS} value={sector} onValueChange={setSector} />
    </FilterBar>
  );
}
