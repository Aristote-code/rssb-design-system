"use client";

import { DatePicker } from "@/registry/ui/date-picker";

export function DateError() {
  return <DatePicker label="Date of birth" required error="Enter your date of birth" />;
}
