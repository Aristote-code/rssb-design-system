"use client";

import { LocationSelect } from "@/registry/ui/location-select";
import { RWANDA_SAMPLE } from "./rwanda-sample";

export function FacilityDistrict() {
  return <LocationSelect legend="District of the health facility" depth="district" data={RWANDA_SAMPLE} />;
}
