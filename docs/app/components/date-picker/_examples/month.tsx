"use client";

import { MonthPicker } from "@/registry/ui/date-picker";

export function ContributionMonth() {
  return <MonthPicker label="Contribution period" hint="For example, 03/2026" required max={new Date()} name="period" />;
}
