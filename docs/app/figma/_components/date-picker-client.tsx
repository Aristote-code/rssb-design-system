"use client";

/**
 * The parts of DatePicker's Figma page that hand the registry a function (days that cannot be chosen,
 * a pension that starts on the 1st): the page is drawn on the server, which cannot pass one, so these
 * client components do, as a product screen would. The dates are fixed so the pictures do not move
 * with the day they are drawn.
 */
import { Calendar, DatePicker, TimeSlotGroup, type TimeSlot } from "@/registry/ui/date-picker";

const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

/** The inline Calendar with weekends unavailable (the md's "Weekdays only"). */
export function WeekdayCalendar({ month, value, label }: { month: Date; value?: Date | null; label?: string }) {
  return <Calendar label={label} defaultMonth={month} value={value ?? null} isDateUnavailable={weekend} showToday={false} />;
}

/** The md's "Required, checked on submit": a pension that starts on the 1st, sent empty. */
export function PensionStartError() {
  return (
    <DatePicker
      label="Pension start date"
      hint="The first day of a month"
      required
      value={null}
      isDateUnavailable={(d) => d.getDate() !== 1}
      error="Enter the date your pension should start"
      tabIndex={-1}
      className="w-full"
    />
  );
}

/* The docs' appointment times: 30 minutes each, the booked ones unavailable. */
const SLOTS: TimeSlot[] = [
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

/** An appointment: the inline Calendar (weekends unavailable) beside the chosen day's times. */
export function Appointment({ date, time, legend }: { date: Date; time: string | null; legend: string }) {
  return (
    <div className="flex w-full items-start gap-24">
      <Calendar label="Appointment date" defaultMonth={date} value={date} isDateUnavailable={weekend} showToday={false} />
      <div className="flex min-w-0 flex-1 flex-col gap-16">
        <TimeSlotGroup legend={legend} hint="Each appointment lasts 30 minutes" required slots={SLOTS} defaultValue={time} />
      </div>
    </div>
  );
}

/** The time slots on their own, as TimeSlotGroup draws them. */
export function Slots({ legend, value, error, disabled }: { legend: string; value?: string | null; error?: string; disabled?: boolean }) {
  return <TimeSlotGroup legend={legend} hint="Each appointment lasts 30 minutes" required slots={SLOTS.slice(0, 6)} defaultValue={value ?? null} error={error} disabled={disabled} />;
}
