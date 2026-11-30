"use client";

import * as React from "react";
import { DateRangePicker, type DateRange } from "@/registry/ui/date-picker";

export function SickLeaveDates() {
  const [range, setRange] = React.useState<DateRange>({ start: null, end: null });
  return <DateRangePicker legend="Dates of sick leave" hint="For example, 14/10/2026 to 23/10/2026" required value={range} onChange={setRange} max={new Date()} names={{ start: "from", end: "to" }} />;
}
