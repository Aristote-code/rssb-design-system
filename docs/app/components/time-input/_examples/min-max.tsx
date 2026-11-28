"use client";

import { TimeInput } from "@/registry/ui/time-input";

export function VisitTime() {
  return <TimeInput label="Time of your visit" hint="Our branches are open from 07:00 to 17:00" min="07:00" max="17:00" required name="visitTime" />;
}
