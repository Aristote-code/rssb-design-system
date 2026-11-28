"use client";

import * as React from "react";
import { Calendar, TimeSlotGroup, formatDate, type TimeSlot } from "@/registry/ui/date-picker";

const slots: TimeSlot[] = [
  { value: "08:30", label: "08:30" },
  { value: "09:00", label: "09:00", unavailable: true },
  { value: "09:30", label: "09:30" },
  { value: "10:00", label: "10:00" },
  { value: "10:30", label: "10:30", unavailable: true },
  { value: "11:00", label: "11:00" },
  { value: "14:00", label: "14:00" },
  { value: "14:30", label: "14:30" },
  { value: "15:00", label: "15:00", unavailable: true },
];
const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

export function TimeSlots() {
  const [date, setDate] = React.useState<Date | null>(null);
  const [time, setTime] = React.useState<string | null>(null);
  return (
    <div className="flex w-full flex-col gap-24 sm:flex-row">
      <Calendar label="Appointment date" value={date} onChange={(d) => { setDate(d); setTime(null); }} min={new Date()} isDateUnavailable={weekend} />
      <div className="flex min-w-0 flex-1 flex-col gap-16">
        {date ? (
          <TimeSlotGroup legend={`Time on ${formatDate(date)}`} hint="Each appointment lasts 30 minutes" required slots={slots} value={time} onChange={setTime} />
        ) : (
          <p className="m-0 text-caption-regular text-secondary">Choose a date to see the times.</p>
        )}
      </div>
    </div>
  );
}
