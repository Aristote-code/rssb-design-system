import type { TimeSlot } from "@/registry/ui/date-picker";

/* Made-up availability for the examples: weekdays from 08:30 to 11:30, some times taken, every day
   whose date is a multiple of 5 fully booked. A product asks its booking service. */
const TIMES = ["08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30"];

export function freeTimes(date: Date): TimeSlot[] {
  const d = date.getDate();
  if (d % 5 === 0) return TIMES.map((t) => ({ value: t, label: t, unavailable: true }));
  return TIMES.map((t, i) => ({ value: t, label: t, unavailable: (d + i) % 3 === 0 }));
}

/* Closed days: weekends (a product adds public holidays). */
export const closed = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

/* The first bookable day: tomorrow. Never today or the past. */
export const tomorrow = () => {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  t.setDate(t.getDate() + 1);
  return t;
};
