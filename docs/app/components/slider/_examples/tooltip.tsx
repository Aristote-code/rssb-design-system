"use client";
import { Slider } from "@/registry/ui/slider";

/* valueLabel="tooltip": the value floats over each thumb. */
export function Tooltip() {
  return <Slider label="Distance from you" defaultValue={10} min={1} max={50} valueLabel="tooltip" formatValue={(v) => `${v} km`} hideNecessity />;
}
