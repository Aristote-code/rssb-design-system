"use client";

import { SlotPicker } from "@/registry/ui/slot-picker";
import { sampleSlots, tomorrow, weekend } from "./slots";

/* The first weekday after tomorrow that has free times, chosen at first. */
function firstOpenDay() {
  const d = tomorrow();
  while (weekend(d) || sampleSlots(d).every((s) => s.unavailable)) d.setDate(d.getDate() + 1);
  return d;
}

export function Chosen() {
  return <SlotPicker legend="When can you come?" required getSlots={sampleSlots} min={tomorrow()} isDateUnavailable={weekend} defaultValue={{ date: firstOpenDay(), time: null }} />;
}
