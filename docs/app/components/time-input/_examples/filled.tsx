"use client";

import { TimeInput } from "@/registry/ui/time-input";

export function FilledTime() {
  return <TimeInput label="Start of shift" defaultValue="07:30" required name="shiftStart" />;
}
