"use client";

import { DateRangePicker } from "@/registry/ui/date-picker";

export function SickLeaveError() {
  return <DateRangePicker legend="Dates of sick leave" required defaultValue={{ start: new Date(2026, 9, 14), end: null }} error="Enter the last day of the sick leave" />;
}
