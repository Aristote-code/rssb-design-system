"use client";
import { Slider } from "@/registry/ui/slider";

/* A range with a field for each end, as a filter in a drawer. */
export function RangeInput() {
  return <Slider label="Age" defaultValue={[25, 40]} min={18} max={80} input unit="years" valueLabel="none" hideNecessity />;
}
