"use client";

import { LocationSelect } from "@/registry/ui/location-select";
import { RWANDA_SAMPLE } from "./rwanda-sample";

export function WorkplaceSector() {
  return <LocationSelect legend="Where is the workplace?" depth="sector" required name="workplace" data={RWANDA_SAMPLE} defaultValue={{ province: "northern", district: "musanze" }} />;
}
