"use client";

import { DatePicker } from "@/registry/ui/date-picker";

const weekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

export function WeekdaysOnly() {
  return <DatePicker label="Visit date" hint="Our offices are open Monday to Friday" required min={new Date()} isDateUnavailable={weekend} />;
}
