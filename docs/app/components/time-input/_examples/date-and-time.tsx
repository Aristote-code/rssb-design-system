"use client";

import { DatePicker } from "@/registry/ui/date-picker";
import { TimeInput } from "@/registry/ui/time-input";

export function AccidentDateTime() {
  return (
    <div className="grid gap-16 sm:grid-cols-2">
      <DatePicker label="Date of the accident" required max={new Date()} name="accidentDate" />
      <TimeInput label="Time of the accident" required name="accidentTime" />
    </div>
  );
}
