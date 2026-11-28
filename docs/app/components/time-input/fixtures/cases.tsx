"use client";

import * as React from "react";
import { TimeInput } from "@/registry/ui/time-input";

/** Test fixture body for tests/time-input.test.mjs: a controlled time with limits, sizes, states and French. */
export function TimeInputCases() {
  const [time, setTime] = React.useState<string | null>(null);
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 pb-64 text-primary">
      <h1 className="text-heading-4">Time input fixtures</h1>
      <form className="grid max-w-measure-narrow gap-24" data-testid="form">
        <div data-case="main">
          <TimeInput label="Time of your visit" hint="Our branches are open from 07:00 to 17:00" min="07:00" max="17:00" required value={time} onValueChange={setTime} name="visit" />
          <p data-testid="value" className="m-0 text-caption-regular">{time ?? "null"}</p>
        </div>
        {(["sm", "md", "lg"] as const).map((s) => (
          <div key={s} data-case={`size-${s}`}>
            <TimeInput label={`Size ${s}`} size={s} hideNecessity defaultValue="09:30" />
          </div>
        ))}
        <div data-case="error">
          <TimeInput label="Time of the accident" required error="Enter the time of the accident" />
        </div>
        <div data-case="disabled">
          <TimeInput label="End of shift" defaultValue="16:00" disabled />
        </div>
        <div data-case="readonly">
          <TimeInput label="Time reported" defaultValue="10:15" readOnly name="reported" />
        </div>
        <div data-case="fr">
          <TimeInput label="Heure de l'accident de travail survenu sur le lieu de travail habituel" text={{ errorFormat: "Saisissez l'heure au format HH:MM, par exemple 14:30" }} hideNecessity />
        </div>
      </form>
    </main>
  );
}
