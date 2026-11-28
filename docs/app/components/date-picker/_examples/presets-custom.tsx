"use client";

import * as React from "react";
import { DateRangePicker, type DateRange, type DateRangePreset } from "@/registry/ui/date-picker";

export function QuarterPresets() {
  const [range, setRange] = React.useState<DateRange>({ start: null, end: null });
  const presets: DateRangePreset[] = [
    { label: "Quarter 1, 2026", range: { start: new Date(2026, 0, 1), end: new Date(2026, 2, 31) } },
    { label: "Quarter 2, 2026", range: { start: new Date(2026, 3, 1), end: new Date(2026, 5, 30) } },
    { label: "Quarter 3, 2026", range: { start: new Date(2026, 6, 1), end: new Date(2026, 8, 30) } },
  ];
  return <DateRangePicker legend="Claims received" hint="A quarter or any two dates" value={range} onChange={setRange} presets={presets} defaultValue={{ start: null, end: null }} />;
}
