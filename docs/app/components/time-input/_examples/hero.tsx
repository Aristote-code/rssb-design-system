"use client";

import { TimeInput } from "@/registry/ui/time-input";

export function AccidentTime() {
  return <TimeInput label="Time of the accident" hint="Use the 24-hour clock, for example 14:30" required name="accidentTime" />;
}
