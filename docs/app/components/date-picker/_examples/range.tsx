"use client";

import * as React from "react";
import { DateRangePicker, type DateRange } from "@/registry/ui/date-picker";

export function ContributionPeriod() {
  const [range, setRange] = React.useState<DateRange>({ start: null, end: null });
  return <DateRangePicker legend="Contribution period" hint="For example, 01/03/2026 to 31/03/2026" required value={range} onChange={setRange} max={new Date()} names={{ start: "from", end: "to" }} />;
}
