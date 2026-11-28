"use client";
import { Slider } from "@/registry/ui/slider";

/* Claims officer: show claims waiting between two ages, in days. */
export function OfficerFilter() {
  return <Slider label="Days waiting" defaultValue={[7, 30]} min={0} max={60} formatValue={(v) => (v === 1 ? "1 day" : `${v} days`)} marks={[{ value: 0, label: "Today" }, { value: 30, label: "30 days" }, { value: 60, label: "60 days" }]} hideNecessity />;
}
