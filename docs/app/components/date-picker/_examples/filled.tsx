"use client";

import { DatePicker } from "@/registry/ui/date-picker";

export function FilledDate() {
  return <DatePicker label="Date the contribution was received" defaultValue={new Date(2026, 10, 12)} required />;
}
