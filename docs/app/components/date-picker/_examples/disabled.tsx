"use client";

import { DatePicker } from "@/registry/ui/date-picker";

export function DisabledDate() {
  return <DatePicker label="Retirement date" hint="Set by RSSB from your date of birth" disabled defaultValue={new Date(2041, 2, 27)} />;
}
