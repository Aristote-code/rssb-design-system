"use client";

import { Combobox } from "@/registry/ui/combobox";
import { sectorOptions } from "./places";

export function SectorSizes() {
  return (
    <div className="grid gap-24">
      <Combobox size="sm" label="Sector (sm, 36)" hideNecessity placeholder="Search sectors" options={sectorOptions("Kicukiro")} />
      <Combobox size="md" label="Sector (md, 40)" hideNecessity placeholder="Search sectors" options={sectorOptions("Kicukiro")} />
      <Combobox size="lg" label="Sector (lg, 48)" hideNecessity placeholder="Search sectors" options={sectorOptions("Kicukiro")} />
    </div>
  );
}
