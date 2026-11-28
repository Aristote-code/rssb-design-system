"use client";
import { Slider } from "@/registry/ui/slider";

/* A range: two thumbs that cannot cross. Filter members by age. */
export function AgeRange() {
  return <Slider label="Age" defaultValue={[18, 65]} min={0} max={100} formatValue={(v) => `${v} years`} hideNecessity />;
}
