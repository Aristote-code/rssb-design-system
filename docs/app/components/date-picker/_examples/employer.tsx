"use client";

import { DatePicker } from "@/registry/ui/date-picker";

export function EmployeeStartDate() {
  return <DatePicker label="Employee's first day of work" hint="Contributions are due from this date" required max={new Date()} />;
}
