"use client";

import * as React from "react";
import type { TimeSlot } from "@/registry/ui/date-picker";
import { SlotPicker, type SlotPickerValue } from "@/registry/ui/slot-picker";

/* A fixed month far ahead (March 2031) so the test never depends on today: the 10th is full, the
   11th has 08:30 and 09:30 booked, weekends are closed. */
const TIMES = ["08:30", "09:00", "09:30", "10:00"];
const slots = (d: Date): TimeSlot[] => TIMES.map((t, i) => ({ value: t, label: t, unavailable: d.getDate() === 10 || (d.getDate() === 11 && i % 2 === 0) }));
const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;
const MIN = new Date(2031, 2, 3);
const MAX = new Date(2031, 2, 28);

export function SlotCases() {
  const [value, setValue] = React.useState<SlotPickerValue>({ date: null, time: null });
  return (
    <>
      <form data-case="pick" onSubmit={(e) => e.preventDefault()}>
        <SlotPicker legend="When can you come?" required name="visit" getSlots={slots} min={MIN} max={MAX} isDateUnavailable={weekend} value={value} onChange={setValue} />
        <output data-part="value">{value.date ? `${value.date.getDate()} ${value.time ?? "-"}` : "-"}</output>
      </form>
      <div data-case="chosen">
        <SlotPicker legend="Chosen" getSlots={slots} min={MIN} max={MAX} isDateUnavailable={weekend} defaultValue={{ date: new Date(2031, 2, 11), time: "09:00" }} />
      </div>
      <div data-case="error">
        <SlotPicker legend="With error" required getSlots={slots} min={MIN} max={MAX} defaultValue={{ date: null, time: null }} error="Choose a date for the appointment" />
      </div>
      <div data-case="rw" lang="rw">
        <SlotPicker legend="Ni ryari wazaza?" calendarText={{ weekdays: ["Ku cyumweru", "Kuwa mbere", "Kuwa kabiri", "Kuwa gatatu", "Kuwa kane", "Kuwa gatanu", "Kuwa gatandatu"], months: ["Mutarama", "Gashyantare", "Werurwe", "Mata", "Gicurasi", "Kamena", "Nyakanga", "Kanama", "Nzeri", "Ukwakira", "Ugushyingo", "Ukuboza"] }} getSlots={slots} min={MIN} max={MAX} defaultValue={{ date: new Date(2031, 2, 12), time: null }} text={{ timeLegend: (d) => `Isaha: ${d}`, free: (f, t) => `Amasaha ${f} kuri ${t} arahari` }} />
      </div>
    </>
  );
}
