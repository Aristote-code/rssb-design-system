import { useEffect, useState } from "react";
import type { TimeSlot } from "@/registry/ui/date-picker";

/* Made-up availability for the examples: weekdays from 08:30 to 11:30, some times booked, and every
   day whose date is a multiple of 5 fully booked. A product asks the booking service. */
const TIMES = ["08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30"];

export function sampleSlots(date: Date): TimeSlot[] {
  const d = date.getDate();
  if (d % 5 === 0) return TIMES.map((t) => ({ value: t, label: t, unavailable: true }));
  return TIMES.map((t, i) => ({ value: t, label: t, unavailable: (d + i) % 3 === 0 }));
}

export const weekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

export const tomorrow = () => {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  t.setDate(t.getDate() + 1);
  return t;
};

/* Tomorrow, read on the client after the page has loaded: a page built on one day and opened on
   another must not draw two different calendars (the server's and the browser's). Until then the
   picker has no first day. A product passes the first bookable day from its booking service. */
export function useTomorrow(): Date | undefined {
  const [day, setDay] = useState<Date>();
  useEffect(() => setDay(tomorrow()), []);
  return day;
}
