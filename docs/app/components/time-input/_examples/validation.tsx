"use client";

import { TimeInput } from "@/registry/ui/time-input";

export function TimeValidation() {
  return <TimeInput label="Time of the incident" defaultValue="25:00" name="incidentTime" />;
}
