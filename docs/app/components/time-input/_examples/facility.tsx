"use client";

import { TimeInput } from "@/registry/ui/time-input";

export function AdmissionTime() {
  return <TimeInput label="Time of admission" hint="As written in the admission register" size="lg" required name="admittedAt" />;
}
