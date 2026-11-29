"use client";

import { LocationSelect } from "@/registry/ui/location-select";
import { RWANDA_SAMPLE } from "./rwanda-sample";

/* Sample data: sectors for Gasabo, Nyarugenge, Kicukiro, Musanze and Huye; cells and villages for
   Kimironko, Nyamirambo and Muhoza only. */
export function WhereYouLive() {
  return <LocationSelect legend="Where do you live?" hint="As on your National ID" required name="home" data={RWANDA_SAMPLE} />;
}
