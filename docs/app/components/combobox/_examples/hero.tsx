"use client";

import { Combobox } from "@/registry/ui/combobox";
import { sectorOptions } from "./places";

export function Sector() {
  return <Combobox label="Sector" hint="The sector in Gasabo where you live" required placeholder="Search sectors" name="sector" options={sectorOptions("Gasabo")} />;
}
