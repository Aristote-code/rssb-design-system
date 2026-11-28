"use client";

import { Fieldset } from "@/registry/ui/field";
import { TimeInput } from "@/registry/ui/time-input";

export function WorkingHours() {
  return (
    <Fieldset legend="Working hours" hint="On a normal working day">
      <div className="grid gap-16 sm:grid-cols-2">
        <TimeInput label="Starts" defaultValue="08:00" required name="startsAt" />
        <TimeInput label="Ends" defaultValue="17:00" required name="endsAt" />
      </div>
    </Fieldset>
  );
}
