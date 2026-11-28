"use client";

import { Combobox } from "@/registry/ui/combobox";
import { sectorOptions } from "./places";

export function SectorOpenList() {
  return <Combobox label="Sector" required placeholder="Search sectors" defaultValue="Gasabo/Kimironko" options={sectorOptions("Gasabo")} />;
}
