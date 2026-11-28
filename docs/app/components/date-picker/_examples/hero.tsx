"use client";

import { DatePicker } from "@/registry/ui/date-picker";

export function DateOfBirth() {
  return <DatePicker label="Date of birth" hint="For example, 27/03/1985" required max={new Date()} defaultMonth={new Date(1990, 0, 1)} name="dateOfBirth" />;
}
