"use client";

import { TimeInput } from "@/registry/ui/time-input";

export function TimeSizes() {
  return (
    <div className="flex flex-col gap-16">
      <TimeInput label="Small" size="sm" hideNecessity />
      <TimeInput label="Medium" hideNecessity />
      <TimeInput label="Large" size="lg" hideNecessity />
    </div>
  );
}
