"use client";

import { DatePicker } from "@/registry/ui/date-picker";

export function ReadOnlyDate() {
  return <DatePicker label="Registration date" readOnly defaultValue={new Date(2019, 5, 3)} />;
}
