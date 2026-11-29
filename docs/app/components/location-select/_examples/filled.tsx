"use client";

import { LocationSelect } from "@/registry/ui/location-select";
import { RWANDA_SAMPLE } from "./rwanda-sample";

export function Filled() {
  return (
    <LocationSelect
      legend="Where do you live?"
      required
      data={RWANDA_SAMPLE}
      defaultValue={{ province: "kigali", district: "gasabo", sector: "kimironko", cell: "bibare", village: "imena" }}
    />
  );
}
