"use client";

import { TimeInput } from "@/registry/ui/time-input";

export function TimeError() {
  return <TimeInput label="Time of the accident" required error="Enter the time of the accident" />;
}
