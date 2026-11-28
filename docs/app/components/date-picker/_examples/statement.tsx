"use client";

import { DateRangePicker } from "@/registry/ui/date-picker";

export function StatementPeriod() {
  return <DateRangePicker legend="Statement period" hint="Up to today" required max={new Date()} defaultValue={{ start: new Date(2026, 0, 1), end: new Date(2026, 5, 30) }} />;
}
