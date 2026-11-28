"use client";

import { ComboboxMultiple } from "@/registry/ui/combobox";
import { ALL_SECTOR_OPTIONS } from "./places";

export function SectorsServed() {
  return (
    <ComboboxMultiple
      label="Sectors served"
      hint="The sectors whose members this health facility treats"
      placeholder="Search sectors"
      name="sectors"
      options={ALL_SECTOR_OPTIONS}
      defaultValue={["Huye/Ngoma", "Huye/Tumba", "Huye/Mukura", "Huye/Huye", "Huye/Mbazi", "Huye/Rusatira"]}
    />
  );
}
