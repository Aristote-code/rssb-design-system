"use client";

import { Combobox } from "@/registry/ui/combobox";
import { ALL_SECTOR_OPTIONS } from "./places";

export function SectorAnyDistrict() {
  return (
    <Combobox
      label="Sector"
      hint="Type part of the name. Each sector shows its district."
      required
      placeholder="Search sectors"
      name="sector"
      options={ALL_SECTOR_OPTIONS}
    />
  );
}
