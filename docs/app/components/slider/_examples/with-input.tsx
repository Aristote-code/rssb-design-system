"use client";
import { Slider } from "@/registry/ui/slider";

/* A number field beside the track for the exact figure: type it, press Enter or move on. */
export function WithInput() {
  return <Slider label="Voluntary contribution rate" defaultValue={7.5} min={0} max={20} step={0.5} formatValue={(v) => `${v}%`} input unit="%" valueLabel="none" required />;
}
