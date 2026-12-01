"use client";

import * as React from "react";
import { SlotPicker, type SlotPickerValue } from "@/registry/ui/slot-picker";
import { sampleSlots, tomorrow, useTomorrow, weekend } from "./slots";

/* The first weekday after tomorrow that has free times. */
function firstOpenDay() {
  const d = tomorrow();
  while (weekend(d) || sampleSlots(d).every((s) => s.unavailable)) d.setDate(d.getDate() + 1);
  return d;
}

/* A day already chosen (set once the page has loaded, as the dates depend on today). */
export function Chosen() {
  const min = useTomorrow();
  const [value, setValue] = React.useState<SlotPickerValue>({ date: null, time: null });
  React.useEffect(() => setValue({ date: firstOpenDay(), time: null }), []);
  return <SlotPicker legend="When can you come?" required getSlots={sampleSlots} min={min} isDateUnavailable={weekend} value={value} onChange={setValue} />;
}
