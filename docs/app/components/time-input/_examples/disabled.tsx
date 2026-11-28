"use client";

import { TimeInput } from "@/registry/ui/time-input";

export function DisabledTime() {
  return <TimeInput label="End of shift" defaultValue="16:00" disabled />;
}
