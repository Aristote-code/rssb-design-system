"use client";

import * as React from "react";
import { DateRangePicker, dateRangePresets, type DateRange } from "@/registry/ui/date-picker";

export function StatementWithPresets() {
  const [range, setRange] = React.useState<DateRange>({ start: null, end: null });
  const [today] = React.useState(() => new Date());
  return <DateRangePicker legend="Statement period" hint="Choose a quick period or two dates" required value={range} onChange={setRange} max={today} presets={dateRangePresets(today)} names={{ start: "from", end: "to" }} />;
}
