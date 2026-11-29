"use client";

import { SlotPicker } from "@/registry/ui/slot-picker";
import { sampleSlots, tomorrow, weekend } from "./slots";

export function WithError() {
  return <SlotPicker legend="When can you come?" required getSlots={sampleSlots} min={tomorrow()} isDateUnavailable={weekend} error="Choose a date for the appointment" />;
}
