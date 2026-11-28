"use client";

import { DatePicker } from "@/registry/ui/date-picker";

export function DateWithHint() {
  return <DatePicker label="Date of the accident" hint="As written on the police report" required max={new Date()} />;
}
