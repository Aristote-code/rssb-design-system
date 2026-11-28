"use client";

import { Combobox } from "@/registry/ui/combobox";
import { sectorOptions } from "./places";

export function SectorError() {
  return <Combobox label="Sector" required placeholder="Search sectors" error="Select the sector you live in" options={sectorOptions("Huye")} />;
}
