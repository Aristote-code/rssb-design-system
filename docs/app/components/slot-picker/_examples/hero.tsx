"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { SlotPicker, type SlotPickerValue } from "@/registry/ui/slot-picker";
import { sampleSlots, useTomorrow, weekend } from "./slots";

export function MedicalBoard() {
  const min = useTomorrow();
  const [value, setValue] = React.useState<SlotPickerValue>({ date: null, time: null });
  const [error, setError] = React.useState<string>();
  const [booked, setBooked] = React.useState("");
  return (
    <form
      noValidate
      className="flex flex-col gap-24"
      onSubmit={(e) => {
        e.preventDefault();
        const problem = !value.date ? "Choose a date for the assessment" : !value.time ? "Choose a time for the assessment" : undefined;
        setError(problem);
        setBooked(problem ? "" : `Assessment booked at ${value.time}`);
      }}
    >
      <SlotPicker
        legend="When can you come to the medical board?"
        hint="Each assessment lasts 30 minutes, at RSSB Kacyiru. Bring your National ID and medical reports"
        required
        name="assessment"
        getSlots={sampleSlots}
        min={min}
        isDateUnavailable={weekend}
        value={value}
        onChange={(v) => {
          setValue(v);
          setError(undefined);
        }}
        error={error}
      />
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Book assessment</Button>
      </div>
      <p role="status" className="m-0 text-caption-regular text-secondary">{booked}</p>
    </form>
  );
}
