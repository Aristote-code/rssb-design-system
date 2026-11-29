"use client";

import { LocationSelect } from "@/registry/ui/location-select";
import { RWANDA_SAMPLE } from "./rwanda-sample";

export function WithError() {
  return (
    <LocationSelect
      legend="Where do you live?"
      depth="sector"
      required
      data={RWANDA_SAMPLE}
      defaultValue={{ province: "kigali", district: "nyarugenge" }}
      error="Choose the sector where you live"
      invalidLevels={{ sector: true }}
    />
  );
}
