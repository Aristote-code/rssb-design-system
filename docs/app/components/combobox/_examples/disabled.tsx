"use client";

import { Combobox } from "@/registry/ui/combobox";

export function SectorBeforeDistrict() {
  return <Combobox label="Sector" hint="Choose your district first" disabled required placeholder="Search sectors" options={[]} />;
}
