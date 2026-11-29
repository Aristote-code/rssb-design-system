"use client";

/**
 * RSSB SlotPicker: book an appointment by choosing a day, then one of its free times. For a medical
 * board assessment, a life-certificate visit, a meeting with an inspector.
 *
 *   Fieldset        the question ("When can you come?"), its hint ("Each appointment lasts 30
 *                   minutes") and the group's error under the parts
 *   Calendar        the RSSB month grid (date-picker.tsx). Days with no free time (full), days
 *                   before min or after max, and days isDateUnavailable names cannot be chosen
 *   TimeSlotGroup   the chosen day's times as radio chips, 3 a row (date-picker.tsx): its legend
 *                   names the day ("Time on Thursday 26 November"), its hint how many are free
 *                   ("4 of 6 times free"); booked times stay in the list, struck through and disabled
 *   prompt          before a day is chosen: "Choose a date to see the times" (caption-regular,
 *                   text-secondary)
 *
 * Choosing another day clears the time (the old time may be booked on the new day). Calendar
 * beside the times from 640, the times under it below. Reuses the DatePicker's Calendar and
 * TimeSlotGroup unchanged; this component only joins them and works out which days are full.
 *
 * Needs: date-picker.tsx (and through it field.tsx, button.tsx, popover.tsx and the Icon files)
 * beside this file, the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind
 * CSS 3.4+ and the cn helper. Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Calendar, TimeSlotGroup, defaultDatePickerText, type DatePickerText, type TimeSlot } from "./date-picker";
import { Fieldset } from "./field";

/** The chosen day and time; null for none. */
export type SlotPickerValue = { date: Date | null; time: string | null };

/** Every word the SlotPicker prints, from the translation files; English by default. */
export type SlotPickerText = {
  /** The Calendar's name: "Appointment date". */
  dateLabel: string;
  /** The times' legend for the chosen day: "Time on Thursday 26 November". */
  timeLegend: (day: string) => string;
  /** The times' hint: "4 of 6 times free". */
  free: (free: number, total: number) => string;
  /** Shown in place of the times before a day is chosen. */
  chooseDate: string;
};

export const defaultSlotPickerText: SlotPickerText = {
  dateLabel: "Appointment date",
  timeLegend: (day) => `Time on ${day}`,
  free: (free, total) => `${free} of ${total} times free`,
  chooseDate: "Choose a date to see the times",
};

/**
 * Colour tokens, read by npm run check:contrast and npm run specs: the prompt shown before a day is
 * chosen. The Calendar's and the time chips' colours are in date-picker.tsx.
 */
const colours = {
  prompt: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
};

const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export type SlotPickerProps = Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "children" | "defaultValue" | "onChange" | "disabled" | "name"> & {
  /** The question: "When can you come?", "Choose a time for the medical board". */
  legend: React.ReactNode;
  /** One sentence under the legend: "Each appointment lasts 30 minutes. Bring your National ID". */
  hint?: React.ReactNode;
  /** The group's error, under the parts: "Choose a date for the appointment", "Choose a time on 26 November". */
  error?: React.ReactNode;
  /** The times of a day, in order; booked ones with unavailable: true. A day with none free is full and cannot be chosen. */
  getSlots: (date: Date) => TimeSlot[];
  /** The chosen day and time (controlled). Pair with onChange. */
  value?: SlotPickerValue;
  /** The day and time at first (uncontrolled). */
  defaultValue?: SlotPickerValue;
  /** Called with the day and time after each choice; a new day clears the time. */
  onChange?: (value: SlotPickerValue) => void;
  /** The first day that can be booked (usually tomorrow). */
  min?: Date;
  /** The last day that can be booked. */
  max?: Date;
  /** Days closed for another reason (weekends, public holidays). Full days are worked out from getSlots. */
  isDateUnavailable?: (date: Date) => boolean;
  /** Field names prefix: the day is sent as `${name}-date` (YYYY-MM-DD) and the time as `${name}-time`. */
  name?: string;
  /** A day and a time must be chosen: no mark. Without it the legend ends with "(Optional)". */
  required?: boolean;
  /** Disables the times (the Calendar stays readable). */
  disabled?: boolean;
  /** The SlotPicker's words, from the translation files. */
  text?: Partial<SlotPickerText>;
  /** The Calendar's words (month and day names, Previous month ...), from the translation files; the times' legend writes the day with them. */
  calendarText?: Partial<DatePickerText>;
};

/** Book an appointment: a Calendar of the days with free times, then the chosen day's times as radio chips. */
export const SlotPicker = React.forwardRef<HTMLFieldSetElement, SlotPickerProps>(function SlotPicker(
  { legend, hint, error, getSlots, value: valueProp, defaultValue, onChange, min, max, isDateUnavailable, name, required = false, disabled = false, text: textProp, calendarText, className, ...props },
  ref,
) {
  const text = { ...defaultSlotPickerText, ...textProp };
  const [inner, setInner] = React.useState<SlotPickerValue>(defaultValue ?? { date: null, time: null });
  const value = valueProp ?? inner;
  const set = (next: SlotPickerValue) => {
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
  };
  // A day is full when it has no time, or every time is booked.
  const full = React.useCallback((d: Date) => {
    const slots = getSlots(d);
    return !slots.length || slots.every((s) => s.unavailable);
  }, [getSlots]);
  const unavailable = React.useCallback((d: Date) => (isDateUnavailable?.(d) ?? false) || full(d), [isDateUnavailable, full]);
  const slots = value.date ? getSlots(value.date) : [];
  const freeCount = slots.filter((s) => !s.unavailable).length;
  // The chosen day in the Calendar's own words ("Thursday 26 November"), the same on the server and in the browser.
  const words = { ...defaultDatePickerText, ...calendarText };
  const day = value.date ? `${words.weekdays[value.date.getDay()]} ${value.date.getDate()} ${words.months[value.date.getMonth()]}` : "";

  return (
    <Fieldset ref={ref} {...props} legend={legend} hint={hint} error={error} required={required} data-component="slot-picker" className={className}>
      <div className="flex flex-col gap-24 sm:flex-row sm:items-start">
        <Calendar
          label={text.dateLabel}
          value={value.date}
          onChange={(d) => set({ date: d, time: value.date && sameDay(value.date, d) ? value.time : null })}
          min={min}
          max={max}
          isDateUnavailable={unavailable}
          showToday={false}
          // Open on the chosen day, else on the first bookable month when booking opens after today.
          defaultMonth={value.date ?? (min && min.getTime() > Date.now() ? min : undefined)}
          text={calendarText}
          data-part="calendar"
          className="shrink-0"
        />
        <div data-part="times" className="min-w-0 flex-1">
          {value.date ? (
            <TimeSlotGroup
              legend={text.timeLegend(day)}
              hint={text.free(freeCount, slots.length)}
              slots={slots}
              value={value.time}
              onChange={(t) => set({ date: value.date, time: t })}
              name={name ? `${name}-time` : undefined}
              required={required}
              disabled={disabled}
            />
          ) : (
            <p data-part="prompt" className={cn("m-0 text-caption-regular", colours.prompt.fg)}>
              {text.chooseDate}
            </p>
          )}
        </div>
      </div>
      {name && value.date ? <input type="hidden" name={`${name}-date`} value={iso(value.date)} /> : null}
    </Fieldset>
  );
});
