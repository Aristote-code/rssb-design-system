"use client";

import { SlotPicker } from "@/registry/ui/slot-picker";
import { sampleSlots, useTomorrow, weekend } from "./slots";

export function WithError() {
  const min = useTomorrow();
  return <SlotPicker legend="When can you come?" required getSlots={sampleSlots} min={min} isDateUnavailable={weekend} error="Choose a date for the appointment" />;
}
