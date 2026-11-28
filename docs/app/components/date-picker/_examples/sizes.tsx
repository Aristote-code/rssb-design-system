"use client";

import { DatePicker } from "@/registry/ui/date-picker";

export function DateSizes() {
  return (
    <div className="flex flex-col gap-16">
      <DatePicker label="Small" size="sm" hideNecessity />
      <DatePicker label="Medium (default)" hideNecessity />
      <DatePicker label="Large" size="lg" hideNecessity />
    </div>
  );
}
