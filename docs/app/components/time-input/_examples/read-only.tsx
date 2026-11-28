"use client";

import { TimeInput } from "@/registry/ui/time-input";

export function ReadOnlyTime() {
  return <TimeInput label="Time reported" defaultValue="10:15" readOnly name="reportedAt" />;
}
