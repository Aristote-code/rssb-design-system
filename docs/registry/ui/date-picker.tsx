"use client";

/**
 * RSSB DatePicker: a labelled date field. People type the date (DD/MM/YYYY) or pick it from a
 * calendar that opens from the calendar button at the end of the box. A date of birth, the date a
 * claim's incident happened, the first day of a contribution month, an appointment.
 *
 *   DatePicker        one date: label, the box (typed DD/MM/YYYY + calendar button), hint or error
 *   DateRangePicker   two dates under one question (Start date, End date), one calendar showing
 *                     two months side by side (one below 640), with optional presets beside it
 *                     (This month, Last 3 months, Last year: dateRangePresets)
 *   MonthPicker       a month and year (a contribution period): typed MM/YYYY or picked from a
 *                     year of months, 3 by 4
 *   Calendar          the month grid on its own, inline: the schedule-appointment panel
 *   TimeSlotGroup     the times of a chosen day, as a set of radio chips (booked ones disabled)
 *
 * Anatomy (AlignUI Datepicker and Untitled UI's date picker and calendar, measured in
 * docs/_review/date-picker/measurements.md): the panel is the popover surface (bg-raised,
 * border-default, radius-lg, shadow-float, padding 16); a month header 40 tall with the previous
 * and next Buttons (ghost sm, icon only) either side of the month name (caption-bold); a row of
 * weekday initials (caption-regular, text-muted); then the days, 40 by 40 (radius-md), 0 apart, in
 * caption-medium. Today is bold with a dot under the number; the selected day is bg-primary with
 * text-on-primary; the days between a range's ends sit on a bg-primary-subtle band; unavailable
 * days are text-neutral-disabled; other months' days are left empty. A footer holds a "Today" Button (outline sm).
 *
 * Keyboard (WAI-ARIA APG date picker dialog and grid): the calendar button opens the panel and
 * focuses the selected day (else today, else the first day that can be chosen). Arrow keys move a
 * day or a week, Home and End to the start and end of the week, Page Up and Page Down a month,
 * with Shift a year; Enter or Space chooses the day; Escape closes and returns focus to the button;
 * Tab cycles through the panel's controls (previous, next, the day, Today). Unavailable days can be
 * reached (aria-disabled) but not chosen.
 *
 * Typed entry: DD/MM/YYYY (also D/M/YYYY, dots, dashes or 8 digits); on blur a filled box is
 * checked (format, a real date, min, max, unavailable) and the message shows under the box through
 * Field; once in error it is checked on every change and clears as soon as the date is right. The
 * same message is set as the input's custom validity, so a form's checkValidity() sees it. An
 * error passed by the product (a required date left empty on submit) shows in its place.
 *
 * Needs: field.tsx, button.tsx, popover.tsx, icon.tsx and icon-data.ts beside this file,
 * @radix-ui/react-popover (the anchor and panel), the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Field, FieldAction, FieldBox, Fieldset, fieldControlClasses, useFieldControl } from "./field";
import { Icon, type IconName } from "./icon";
import { Popover, PopoverTrigger } from "./popover";

/* The same three sizes as Button and every RSSB control (ControlSize in field.tsx). */
type ControlSize = "sm" | "md" | "lg";

/** single: one date (DatePicker). range: a start and an end date (DateRangePicker). */
export type CalendarMode = "single" | "range";

/** A start and an end date; either is null until chosen. */
export type DateRange = { start: Date | null; end: Date | null };

/* ---- Words ------------------------------------------------------------------------------------ */

/** Every word the date picker shows or announces. English by default; pass the translations. */
export type DatePickerText = {
  /** Month names, January first. Used in the calendar heading and the days' names. */
  months: string[];
  /** Weekday names, Sunday first: the days' names ("Thursday 26 November 2026") and the column headers' full names. */
  weekdays: string[];
  /** Weekday initials over the columns, Sunday first ("Su", "Mo"). */
  weekdaysShort: string[];
  /** The format shown in an empty box: "DD/MM/YYYY". */
  placeholder: string;
  /** The calendar button's name with no date: "Choose date". */
  chooseDate: string;
  /** The calendar button's name with a date: "Change date, Thursday 26 November 2026". */
  changeDate: (date: string) => string;
  /** The previous-month Button's name. */
  previousMonth: string;
  /** The next-month Button's name. */
  nextMonth: string;
  /** The footer Button that goes to today. */
  today: string;
  /** DateRangePicker: the first box's label. */
  startDate: string;
  /** DateRangePicker: the second box's label. */
  endDate: string;
  /** Read after an unavailable day's name: "not available". */
  unavailable: string;
  /** The typed text is not a date in the format. */
  errorFormat: string;
  /** The numbers are in the format but the day does not exist (31/02/2026). */
  errorNotReal: string;
  /** Before min: "Enter a date on or after 01/01/2026". */
  errorBeforeMin: (min: string) => string;
  /** After max: "Enter a date on or before 27/11/2026". */
  errorAfterMax: (max: string) => string;
  /** The date is one that cannot be chosen (a closed day, a booked date). */
  errorUnavailable: string;
  /** DateRangePicker: the end is before the start. */
  errorRangeOrder: string;
  /** DateRangePicker presets: the name of the group of quick choices. */
  presets: string;
  /** dateRangePresets: "Last month", the whole month before this one. */
  presetLastMonth: string;
  /** dateRangePresets: "Last 3 months", to today. */
  presetLast3Months: string;
  /** dateRangePresets: "Last 6 months", to today. */
  presetLast6Months: string;
  /** dateRangePresets: "This year", from 1 January to today. */
  presetThisYear: string;
  /** dateRangePresets: "Last year", the whole year before this one. */
  presetLastYear: string;
  /** MonthPicker: short month names, January first, in the month grid ("Jan"). */
  monthsShort: string[];
  /** MonthPicker: the format shown in an empty box, "MM/YYYY". */
  monthPlaceholder: string;
  /** MonthPicker: the calendar button's name with no month. */
  chooseMonth: string;
  /** MonthPicker: the calendar button's name with a month: "Change month, March 2026". */
  changeMonth: (month: string) => string;
  /** MonthPicker: the previous-year Button's name. */
  previousYear: string;
  /** MonthPicker: the next-year Button's name. */
  nextYear: string;
  /** MonthPicker footer Button, and the "This month" preset. */
  thisMonth: string;
  /** MonthPicker: the typed text is not a month in the format. */
  errorMonthFormat: string;
  /** MonthPicker: the month number is not 01 to 12. */
  errorMonthNotReal: string;
  /** MonthPicker: before min, "Enter January 2024 or later". */
  errorMonthBeforeMin: (min: string) => string;
  /** MonthPicker: after max, "Enter November 2026 or earlier". */
  errorMonthAfterMax: (max: string) => string;
};

export const defaultDatePickerText: DatePickerText = {
  months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  weekdaysShort: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  placeholder: "DD/MM/YYYY",
  chooseDate: "Choose date",
  changeDate: (date) => `Change date, ${date}`,
  previousMonth: "Previous month",
  nextMonth: "Next month",
  today: "Today",
  startDate: "Start date",
  endDate: "End date",
  unavailable: "not available",
  errorFormat: "Enter the date as DD/MM/YYYY, for example 27/03/2026",
  errorNotReal: "Enter a real date: check the day and the month",
  errorBeforeMin: (min) => `Enter a date on or after ${min}`,
  errorAfterMax: (max) => `Enter a date on or before ${max}`,
  errorUnavailable: "This date cannot be chosen. Choose another date",
  errorRangeOrder: "The end date must be the same as or after the start date",
  presets: "Quick choices",
  presetLastMonth: "Last month",
  presetLast3Months: "Last 3 months",
  presetLast6Months: "Last 6 months",
  presetThisYear: "This year",
  presetLastYear: "Last year",
  monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  monthPlaceholder: "MM/YYYY",
  chooseMonth: "Choose month",
  changeMonth: (month) => `Change month, ${month}`,
  previousYear: "Previous year",
  nextYear: "Next year",
  thisMonth: "This month",
  errorMonthFormat: "Enter the month as MM/YYYY, for example 03/2026",
  errorMonthNotReal: "Enter a real month: from 01 to 12",
  errorMonthBeforeMin: (min) => `Enter ${min} or later`,
  errorMonthAfterMax: (max) => `Enter ${max} or earlier`,
};

function useText(text?: Partial<DatePickerText>): DatePickerText {
  return React.useMemo(() => ({ ...defaultDatePickerText, ...text }), [text]);
}

/* ---- Dates ------------------------------------------------------------------------------------ */

/* Local calendar dates at midnight; times never matter here. */
const PLACEHOLDER = new Date(2000, 0, 1);
const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const ymd = (y: number, m: number, d: number) => new Date(y, m, d);
const daysIn = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const addDays = (d: Date, n: number) => ymd(d.getFullYear(), d.getMonth(), d.getDate() + n);
function addMonths(d: Date, n: number) {
  const y = d.getFullYear();
  const m = d.getMonth() + n;
  return ymd(y, m, Math.min(d.getDate(), daysIn(new Date(y, m, 1).getFullYear(), new Date(y, m, 1).getMonth())));
}
const firstOfMonth = (d: Date) => ymd(d.getFullYear(), d.getMonth(), 1);
const same = (a: Date | null | undefined, b: Date | null | undefined) => Boolean(a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate());
const before = (a: Date, b: Date) => day(a).getTime() < day(b).getTime();
const monthsApart = (a: Date, b: Date) => (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
const pad = (n: number, w = 2) => String(n).padStart(w, "0");

/** 26/11/2026: the way the box shows a date. */
export function formatDate(date: Date): string {
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${pad(date.getFullYear(), 4)}`;
}

/** 2026-11-26: the value a form submits (the hidden input named by name). */
const iso = (date: Date) => `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const longDate = (date: Date, t: DatePickerText) => `${t.weekdays[date.getDay()]} ${date.getDate()} ${t.months[date.getMonth()]} ${date.getFullYear()}`;

type Parsed = { date: Date } | { error: "format" | "notReal" };

/** Reads a typed date: DD/MM/YYYY, D/M/YYYY, with / . - or spaces, or 8 digits (DDMMYYYY). */
export function parseDate(input: string): Date | null {
  const r = parse(input);
  return "date" in r ? r.date : null;
}

function parse(input: string): Parsed {
  const s = input.trim();
  const m = /^(\d{1,2})\s*[/.\- ]\s*(\d{1,2})\s*[/.\- ]\s*(\d{4})$/.exec(s) ?? /^(\d{2})(\d{2})(\d{4})$/.exec(s);
  if (!m) return { error: "format" };
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || d < 1 || d > daysIn(y, mo - 1) || y < 1000) return { error: "notReal" };
  return { date: ymd(y, mo - 1, d) };
}

type Limits = { min?: Date; max?: Date; isDateUnavailable?: (date: Date) => boolean };

function blocked(date: Date, { min, max, isDateUnavailable }: Limits) {
  return Boolean((min && before(date, min)) || (max && before(max, date)) || isDateUnavailable?.(date));
}

/** The message for a typed value, or undefined when it is empty or a date that can be chosen. */
function check(text: string, limits: Limits, t: DatePickerText): string | undefined {
  if (!text.trim()) return undefined;
  const r = parse(text);
  if ("error" in r) return r.error === "format" ? t.errorFormat : t.errorNotReal;
  if (limits.min && before(r.date, limits.min)) return t.errorBeforeMin(formatDate(limits.min));
  if (limits.max && before(limits.max, r.date)) return t.errorAfterMax(formatDate(limits.max));
  if (limits.isDateUnavailable?.(r.date)) return t.errorUnavailable;
  return undefined;
}

/** Today, read after the first render on the client (so server and client draw the same first frame). */
function useToday() {
  const [today, setToday] = React.useState<Date | null>(null);
  React.useEffect(() => setToday(day(new Date())), []);
  return today;
}

/** True from 640 wide (the sm breakpoint): the range calendar shows two months. */
function useWide() {
  const [wide, setWide] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return wide;
}

/* ---- Colours ---------------------------------------------------------------------------------- */

/**
 * Colour classes per part, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name. The calendar sits on the popover surface (bg-raised); inline
 * (Calendar on a card) the same pairs hold on bg-surface.
 *   day       a day that can be chosen; hover fills bg-muted; unavailable days are
 *             text-neutral-disabled (the disabled pair, 3:1)
 *   selected  the chosen day, and both ends of a range
 *   range     the days between a range's ends, on the band
 *   weekday   the weekday initials over the columns
 *   heading   the month name
 *   slot      a time slot chip at rest, the light control edge (border-soft); hover edge
 *             border-primary; booked ones disabled
 *   slotOn    the chosen time slot: the bg-primary fill is its edge (no border of its own)
 *   preset    a DateRangePicker preset in the panel: hover fills bg-muted
 *   presetOn  the preset whose range is the chosen one (the selected-row fill)
 */
const colours = {
  day: {
    bg: "bg-raised",
    fg: "text-primary",
    bgHover: "hover:bg-muted",
    bgDisabled: "bg-raised",
    fgDisabled: "text-neutral-disabled",
  },
  selected: {
    bg: "bg-primary",
    fg: "text-on-primary",
    bgHover: "hover:bg-primary-hover",
  },
  range: {
    bg: "bg-primary-subtle",
    fg: "text-primary",
  },
  weekday: {
    bg: "bg-raised",
    fg: "text-muted",
  },
  heading: {
    bg: "bg-raised",
    fg: "text-primary",
  },
  slot: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-soft",
    bgDisabled: "bg-subtle",
    fgDisabled: "text-neutral-disabled",
    borderDisabled: "border-soft-disabled",
  },
  slotOn: {
    bg: "bg-primary",
    fg: "text-on-primary",
    border: "border-transparent",
  },
  preset: {
    bg: "bg-raised",
    fg: "text-secondary",
    bgHover: "hover:bg-muted",
    fgHover: "hover:text-primary",
    fgDisabled: "text-neutral-disabled",
  },
  presetOn: {
    bg: "bg-primary-subtle",
    fg: "text-primary",
  },
};

/* Radix writes these on the panel while it is open; the size classes read them. Listed so
   lint:usage knows they are defined: they are not RSSB tokens. */
const RADIX_VARS: Record<string, string> = {
  "--radix-popover-content-available-width": "room across, from the anchor to the viewport edge",
  "--radix-popover-content-available-height": "room down (or up), from the anchor to the viewport edge",
};
void RADIX_VARS;

/* The popover surface (as Popover): bg-raised, border-default, radius-lg, shadow-float, padding 16,
   8 from the field box and 8 clear of the viewport edge; never wider or taller than the room. */
const panel = cn(
  "z-popover overflow-auto overscroll-contain rounded-lg border p-16 font-sans shadow-float outline-none",
  "max-w-[var(--radix-popover-content-available-width)] max-h-[var(--radix-popover-content-available-height)]",
  colours.heading.bg,
  colours.heading.fg,
  "border-default",
);

/* A day: 40 by 40 (the control-md-height). RSSB-GAP: a calendar-day-size token (40); the
   control-md-height stands in, as the day sits in a row of 40-tall controls. */
const dayBox = "h-control-md-height w-control-md-height";

/* ---- Calendar --------------------------------------------------------------------------------- */

export type CalendarProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> & {
  /** "single" (default): one date. "range": a start, then an end; the days between sit on a band. */
  mode?: CalendarMode;
  /** single: the chosen date (controlled). null for none. */
  value?: Date | null;
  /** single: the date chosen at first (uncontrolled). */
  defaultValue?: Date | null;
  /** single: called with the day chosen (click, Enter or Space). */
  onChange?: (date: Date) => void;
  /** range: the chosen range (controlled). */
  range?: DateRange;
  /** range: the range at first (uncontrolled). */
  defaultRange?: DateRange;
  /** range: called after each choice: { start, end: null } after the first day, then both. */
  onRangeChange?: (range: DateRange) => void;
  /** The first day that can be chosen. Days before it show but are unavailable. */
  min?: Date;
  /** The last day that can be chosen. Days after it show but are unavailable. */
  max?: Date;
  /** Other days that cannot be chosen (weekends, closed days, fully booked days). */
  isDateUnavailable?: (date: Date) => boolean;
  /** How many months side by side: 1 (default) or 2 (a range on a wide screen). */
  numberOfMonths?: 1 | 2;
  /** The month shown at first. Defaults to the chosen date's month, else today's. */
  defaultMonth?: Date;
  /** 1 (default): weeks start on Monday, as in Rwanda. 0: Sunday. */
  weekStartsOn?: 0 | 1;
  /** Shows the footer "Today" Button. Default true. */
  showToday?: boolean;
  /** The grid's name when the calendar stands on its own: "Appointment date". In the DatePicker panel the month heading names it. */
  label?: string;
  /** Moves focus to the active day when it first draws (the DatePicker panel does). */
  autoFocus?: boolean;
  /** The words, from the translation files; English by default. */
  text?: Partial<DatePickerText>;
};

/**
 * The month grid: a header with previous / next and the month name, the weekday initials, the
 * days, and a "Today" Button. One focusable day at a time (roving tabindex); the grid follows
 * the WAI-ARIA APG date picker keys.
 */
export const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(function Calendar(
  {
    mode = "single",
    value: valueProp,
    defaultValue = null,
    onChange,
    range: rangeProp,
    defaultRange,
    onRangeChange,
    min,
    max,
    isDateUnavailable,
    numberOfMonths = 1,
    defaultMonth,
    weekStartsOn = 1,
    showToday = true,
    label,
    autoFocus = false,
    text: textProp,
    className,
    ...props
  },
  ref,
) {
  const t = useText(textProp);
  const today = useToday();
  const id = React.useId().replace(/:/g, "");
  const [valueState, setValueState] = React.useState<Date | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : valueState;
  const [rangeState, setRangeState] = React.useState<DateRange>(defaultRange ?? { start: null, end: null });
  const range = rangeProp ?? rangeState;
  const limits = React.useMemo(() => ({ min, max, isDateUnavailable }), [min, max, isDateUnavailable]);
  const anchorDate = mode === "range" ? range.start : value;
  // With no date and no defaultMonth the month shown is today's, which is only read on the client:
  // until then a fixed placeholder month is kept and no days are drawn (no hydration mismatch).
  const [month, setMonth] = React.useState<Date>(() => firstOfMonth(defaultMonth ?? anchorDate ?? PLACEHOLDER));
  const [focused, setFocused] = React.useState<Date>(() => day(anchorDate ?? defaultMonth ?? PLACEHOLDER));
  const [ready, setReady] = React.useState(Boolean(defaultMonth ?? anchorDate));
  const [hovered, setHovered] = React.useState<Date | null>(null);
  const gridRef = React.useRef<HTMLDivElement | null>(null);
  const moveFocus = React.useRef(false);

  // Before today is known, the first render uses the month given; once known, an empty calendar
  // with no defaultMonth starts on today's month (only on the client: no hydration mismatch).
  const placed = React.useRef(Boolean(defaultMonth ?? anchorDate));
  React.useEffect(() => {
    if (!today || placed.current) return;
    placed.current = true;
    setMonth(firstOfMonth(today));
    setFocused(today);
    setReady(true);
  }, [today]);

  // A new value from outside shows its month.
  const anchorKey = anchorDate ? iso(anchorDate) : "";
  React.useEffect(() => {
    if (!anchorDate) return;
    setFocused(day(anchorDate));
    setMonth((m) => {
      const apart = monthsApart(m, anchorDate);
      return apart >= 0 && apart < numberOfMonths ? m : firstOfMonth(anchorDate);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchorKey]);

  // Focus the active day after a keyboard move (and once on open with autoFocus).
  React.useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>('[data-focus-target="true"]')?.focus();
  });
  React.useEffect(() => {
    if (!autoFocus || !ready) return;
    const frame = requestAnimationFrame(() => gridRef.current?.querySelector<HTMLElement>('[data-focus-target="true"]')?.focus());
    return () => cancelAnimationFrame(frame);
  }, [autoFocus, ready]);

  /** Moves the active day, showing its month. */
  const goTo = (date: Date, focus = true) => {
    const d = day(date);
    setFocused(d);
    setMonth((m) => {
      const apart = monthsApart(m, d);
      if (apart < 0) return firstOfMonth(d);
      if (apart >= numberOfMonths) return firstOfMonth(addMonths(d, -(numberOfMonths - 1)));
      return m;
    });
    moveFocus.current = focus;
  };

  const choose = (date: Date) => {
    if (blocked(date, limits)) return;
    setFocused(date);
    if (mode === "single") {
      if (valueProp === undefined) setValueState(date);
      onChange?.(date);
      return;
    }
    const next: DateRange = !range.start || range.end ? { start: date, end: null } : before(date, range.start) ? { start: date, end: range.start } : { start: range.start, end: date };
    if (!rangeProp) setRangeState(next);
    onRangeChange?.(next);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    // Only the days move and choose; the month Buttons keep their own keys.
    if (!(event.target as HTMLElement).dataset?.date) return;
    const k = event.key;
    let next: Date | null = null;
    if (k === "ArrowLeft") next = addDays(focused, -1);
    else if (k === "ArrowRight") next = addDays(focused, 1);
    else if (k === "ArrowUp") next = addDays(focused, -7);
    else if (k === "ArrowDown") next = addDays(focused, 7);
    else if (k === "Home") next = addDays(focused, -((focused.getDay() - weekStartsOn + 7) % 7));
    else if (k === "End") next = addDays(focused, 6 - ((focused.getDay() - weekStartsOn + 7) % 7));
    else if (k === "PageUp") next = addMonths(focused, event.shiftKey ? -12 : -1);
    else if (k === "PageDown") next = addMonths(focused, event.shiftKey ? 12 : 1);
    else if (k === "Enter" || k === " ") {
      event.preventDefault();
      choose(focused);
      return;
    }
    if (!next) return;
    event.preventDefault();
    goTo(next);
  };

  // The band: the chosen range, or while choosing the end, from the start to the day under the pointer or focus.
  const preview = mode === "range" && range.start && !range.end ? hovered : null;
  const bandStart = mode === "range" ? (preview && range.start && before(preview, range.start) ? preview : range.start) : null;
  const bandEnd = mode === "range" ? (range.end ?? (preview && range.start && before(range.start, preview) ? preview : range.start)) : null;
  const inBand = (d: Date) => Boolean(bandStart && bandEnd && !before(d, bandStart) && !before(bandEnd, d));
  const isEnd = (d: Date) => (mode === "range" ? same(d, range.start) || same(d, range.end) : same(d, value));

  const months = Array.from({ length: numberOfMonths }, (_, i) => addMonths(month, i));
  const headingId = (i: number) => `${id}-month-${i}`;
  const todayBlocked = today ? blocked(today, limits) : true;

  return (
    <div ref={ref} data-rssb="calendar" data-mode={mode} {...props} className={cn("flex w-fit max-w-full flex-col gap-12 font-sans", className)}>
      {/* Until today is known (no date, no defaultMonth) the placeholder month keeps the size but is hidden. */}
      <div ref={gridRef} aria-hidden={ready ? undefined : true} className={cn("flex flex-col gap-24 sm:flex-row", !ready && "invisible")} onKeyDown={onKeyDown}>
        {months.map((m, i) => {
          const first = i === 0;
          const last = i === months.length - 1;
          const lead = (m.getDay() - weekStartsOn + 7) % 7;
          const count = daysIn(m.getFullYear(), m.getMonth());
          const weeks = Math.ceil((lead + count) / 7);
          const cells = Array.from({ length: weeks * 7 }, (_, n) => addDays(m, n - lead));
          const order = Array.from({ length: 7 }, (_, n) => (n + weekStartsOn) % 7);
          return (
            <div key={i} data-part="month" className="flex flex-col gap-8">
              <div data-part="header" className="flex h-control-md-height items-center justify-between gap-8">
                {first ? (
                  <Button variant="ghost" size="sm" iconOnly aria-label={t.previousMonth} onClick={() => setMonth((x) => addMonths(x, -1))}>
                    <CalendarIcon name="chevron-left" />
                  </Button>
                ) : (
                  <span aria-hidden="true" className="w-control-sm-height" />
                )}
                <h2 id={headingId(i)} aria-live={first ? "polite" : undefined} className={cn("m-0 flex-1 text-center text-caption-bold", colours.heading.fg)}>
                  {t.months[m.getMonth()]} {m.getFullYear()}
                </h2>
                {last ? (
                  <Button variant="ghost" size="sm" iconOnly aria-label={t.nextMonth} onClick={() => setMonth((x) => addMonths(x, 1))}>
                    <CalendarIcon name="chevron-right" />
                  </Button>
                ) : (
                  <span aria-hidden="true" className="w-control-sm-height" />
                )}
              </div>
              <table role="grid" aria-labelledby={label ? undefined : headingId(i)} aria-label={label ? `${label}, ${t.months[m.getMonth()]} ${m.getFullYear()}` : undefined} aria-multiselectable={mode === "range" || undefined} className="border-collapse">
                <thead>
                  <tr>
                    {order.map((w) => (
                      <th key={w} scope="col" abbr={t.weekdays[w]} className={cn("h-control-md-height p-0 text-center text-caption-regular font-sans", colours.weekday.fg)}>
                        {t.weekdaysShort[w]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: weeks }, (_, w) => (
                    <tr key={w}>
                      {cells.slice(w * 7, w * 7 + 7).map((d, col) => {
                        const outside = d.getMonth() !== m.getMonth();
                        if (outside) {
                          // Other months' days are left empty: a faded number cannot meet text contrast, and it is not a choice.
                          return <td key={col} className="p-0" />;
                        }
                        const unavailable = blocked(d, limits);
                        const end = isEnd(d);
                        const band = inBand(d);
                        const isToday = same(d, today);
                        const target = same(d, focused);
                        const bandFirst = band && (same(d, bandStart) || col === 0 || d.getDate() === 1);
                        const bandLast = band && (same(d, bandEnd) || col === 6 || d.getDate() === count);
                        return (
                          <td
                            key={col}
                            aria-selected={mode === "range" ? end || band : end}
                            className={cn("p-0", band && colours.range.bg, bandFirst && "rounded-s-md", bandLast && "rounded-e-md")}
                          >
                            <button
                              type="button"
                              tabIndex={target ? 0 : -1}
                              data-focus-target={target ? "true" : undefined}
                              data-date={iso(d)}
                              data-today={isToday ? "" : undefined}
                              data-selected={end ? "" : undefined}
                              data-in-range={band && !end ? "" : undefined}
                              aria-disabled={unavailable || undefined}
                              aria-current={isToday ? "date" : undefined}
                              aria-label={`${longDate(d, t)}${unavailable ? `, ${t.unavailable}` : ""}`}
                              onClick={() => {
                                if (unavailable) return;
                                goTo(d, false);
                                choose(d);
                              }}
                              onFocus={() => {
                                if (!same(d, focused)) setFocused(d);
                                if (mode === "range") setHovered(d);
                              }}
                              onMouseEnter={() => mode === "range" && setHovered(d)}
                              onMouseLeave={() => mode === "range" && setHovered(null)}
                              className={cn(
                                "relative inline-flex cursor-pointer select-none items-center justify-center rounded-md border-0 p-0 font-sans outline-none",
                                "transition-colors duration-fast ease-standard motion-reduce:transition-none focus-visible:focus-ring",
                                dayBox,
                                isToday ? "text-caption-bold" : "text-caption-medium",
                                end
                                  ? cn(colours.selected.bg, colours.selected.fg, colours.selected.bgHover)
                                  : unavailable
                                    ? cn("cursor-not-allowed bg-transparent", colours.day.fgDisabled)
                                    : band
                                      ? cn("bg-transparent", colours.range.fg, "hover:bg-muted")
                                      : cn("bg-transparent", colours.day.fg, colours.day.bgHover),
                              )}
                            >
                              {d.getDate()}
                              {isToday ? (
                                // Today's dot: 4 by 4, 6 under the number's centre line.
                                <span aria-hidden="true" data-part="today-dot" className={cn("absolute bottom-4 left-1/2 size-4 -translate-x-1/2 rounded-full", end ? "bg-surface" : "bg-primary")} />
                              ) : null}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
      {showToday ? (
        <div data-part="footer" className="flex items-center justify-start">
          <Button
            variant="outline"
            size="sm"
            disabled={todayBlocked}
            onClick={() => {
              if (!today) return;
              goTo(today);
              choose(today);
            }}
          >
            {t.today}
          </Button>
        </div>
      ) : null}
    </div>
  );
});

/* Icons inside the month Buttons (linear, sized by the Button). */
function CalendarIcon({ name }: { name: IconName }) {
  return <Icon name={name} />;
}

/* ---- The panel -------------------------------------------------------------------------------- */

/** The calendar panel: a dialog anchored to the field. Tab cycles inside it (Radix FocusScope loop). */
function CalendarPanel({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-rssb="date-picker-panel"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        side="bottom"
        align="start"
        sideOffset={8}
        collisionPadding={8}
        className={panel}
        onOpenAutoFocus={(event) => {
          // The Calendar focuses its active day itself (autoFocus); keep Radix from focusing the panel first.
          event.preventDefault();
        }}
      >
        {children}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}

/* ---- DatePicker ------------------------------------------------------------------------------- */

export type DatePickerProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "required" | "disabled" | "readOnly" | "children" | "placeholder"> & {
  /** The question, a noun phrase in sentence case, always visible above the box ("Date of birth"). */
  label: React.ReactNode;
  /** One short sentence under the box: an example or where to find the date ("For example, 27/03/1985"). The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** The product's error (a required date left empty on submit): "Enter your date of birth". Shown in place of the field's own format and range messages. */
  error?: React.ReactNode;
  /** sm 36, md 40 (default), lg 48: the Button heights. lg for mobile forms. */
  size?: ControlSize;
  /** The chosen date (controlled); null for none. */
  value?: Date | null;
  /** The date at first (uncontrolled). */
  defaultValue?: Date | null;
  /** Called with the date when a valid date is typed or picked, and with null when the box is emptied or holds something that is not a date. */
  onChange?: (date: Date | null) => void;
  /** The first date that can be chosen: earlier days are unavailable in the calendar, and a typed earlier date gets "Enter a date on or after …". */
  min?: Date;
  /** The last date that can be chosen ("today" for a date of birth or an incident date). */
  max?: Date;
  /** Other dates that cannot be chosen (weekends, public holidays, fully booked days). */
  isDateUnavailable?: (date: Date) => boolean;
  /** Sets required and aria-required; the label shows no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)": a filter in a toolbar. */
  hideNecessity?: boolean;
  /** Unavailable: faded, not focusable, not submitted. Say why nearby. */
  disabled?: boolean;
  /** Shown but not editable: no calendar button. */
  readOnly?: boolean;
  /** 1 (default): weeks start on Monday. 0: Sunday. */
  weekStartsOn?: 0 | 1;
  /** The month the calendar opens on when the box is empty: the most likely date's month (a date of birth: 30 years ago). Default: today's. */
  defaultMonth?: Date;
  /** The form field name: a hidden input submits the date as YYYY-MM-DD. */
  name?: string;
  /** The words, from the translation files; English by default. */
  text?: Partial<DatePickerText>;
};

/** One date: a labelled box for DD/MM/YYYY with a calendar button at its end; the hint or the error under it. */
export const DatePicker = React.forwardRef<HTMLInputElement, DatePickerProps>(function DatePicker(
  { label, hint, error, size = "md", required = false, hideNecessity = false, disabled = false, readOnly = false, id, className, style, ...props },
  ref,
) {
  const [own, setOwn] = React.useState<string | undefined>();
  return (
    <Field label={label} hint={hint} error={error ?? own} required={required} hideNecessity={hideNecessity} disabled={disabled} readOnly={readOnly} controlId={id} className={className} style={style}>
      <DateControl ref={ref} size={size} onMessage={setOwn} {...props} />
    </Field>
  );
});

type DateControlProps = Omit<DatePickerProps, "label" | "hint" | "error" | "required" | "hideNecessity" | "disabled" | "readOnly" | "className" | "style" | "id"> & {
  size: ControlSize;
  /** The field's own message (format, range), or undefined. */
  onMessage: (message: string | undefined) => void;
};

const DateControl = React.forwardRef<HTMLInputElement, DateControlProps>(function DateControl(
  { size, value: valueProp, defaultValue = null, onChange, min, max, isDateUnavailable, weekStartsOn = 1, defaultMonth, name, text: textProp, onMessage, onBlur, "aria-describedby": describedBy, ...rest },
  ref,
) {
  const field = useFieldControl();
  if (!field) throw new Error("DatePicker: DateControl must be inside a Field.");
  const t = useText(textProp);
  const limits = React.useMemo(() => ({ min, max, isDateUnavailable }), [min, max, isDateUnavailable]);
  const [valueState, setValueState] = React.useState<Date | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : valueState;
  const [typed, setTyped] = React.useState(() => (value ? formatDate(value) : ""));
  const [open, setOpen] = React.useState(false);
  const [message, setMessage] = React.useState<string | undefined>();
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  // A value from outside replaces the text unless the text already says that date.
  const key = value ? iso(value) : "";
  React.useEffect(() => {
    setTyped((cur) => {
      const p = parse(cur);
      if (value && "date" in p && same(p.date, value)) return cur;
      // Text that is not a date that can be chosen stays (its message explains it).
      if (!value && cur && ("error" in p || blocked(p.date, limits))) return cur;
      return value ? formatDate(value) : "";
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const show = (m: string | undefined) => {
    setMessage(m);
    onMessage(m);
    inputRef.current?.setCustomValidity(m ?? "");
  };

  const commit = (date: Date | null) => {
    if (valueProp === undefined) setValueState(date);
    if (!same(date, value) || (date === null) !== (value === null)) onChange?.(date);
  };

  const setRefs = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const action =
    field.readOnly ? undefined : (
      <PopoverTrigger>
        <FieldAction size={size} icon="calendar" disabled={field.disabled} aria-label={value ? t.changeDate(longDate(value, t)) : t.chooseDate} data-part="calendar-button" />
      </PopoverTrigger>
    );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Anchor asChild>
        <FieldBox size={size} invalid={field.invalid} disabled={field.disabled} readOnly={field.readOnly} action={action}>
          <input
            ref={setRefs}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder={t.placeholder}
            {...rest}
            id={field.id}
            value={typed}
            required={field.required || undefined}
            aria-required={field.required || undefined}
            aria-invalid={field.invalid || undefined}
            aria-describedby={[field.describedBy, describedBy].filter(Boolean).join(" ") || undefined}
            disabled={field.disabled || undefined}
            readOnly={field.readOnly || undefined}
            data-rssb="date-picker"
            className={fieldControlClasses()}
            onChange={(event) => {
              const next = event.target.value;
              setTyped(next);
              const p = parse(next);
              const ok = "date" in p && !blocked(p.date, limits);
              commit(ok ? p.date : null);
              // Once in error, check on every change and clear as soon as it is right.
              if (message) show(check(next, limits, t));
            }}
            onBlur={(event) => {
              onBlur?.(event);
              const m = check(typed, limits, t);
              show(m);
              // A good date is rewritten in the format (1/3/2026 -> 01/03/2026).
              const p = parse(typed);
              if (!m && "date" in p) setTyped(formatDate(p.date));
            }}
          />
        </FieldBox>
      </PopoverPrimitive.Anchor>
      {name ? <input type="hidden" name={name} value={value ? iso(value) : ""} /> : null}
      {open ? (
        <CalendarPanel>
          <Calendar
            value={value}
            min={min}
            max={max}
            isDateUnavailable={isDateUnavailable}
            weekStartsOn={weekStartsOn}
            defaultMonth={value ?? defaultMonth}
            text={textProp}
            autoFocus
            onChange={(date) => {
              commit(date);
              setTyped(formatDate(date));
              show(undefined);
              setOpen(false);
            }}
          />
        </CalendarPanel>
      ) : null}
    </Popover>
  );
});

/* ---- MonthPicker ------------------------------------------------------------------------------ */

/* Months as one number (year * 12 + month) so they compare and step simply. */
const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();
const fromIndex = (n: number) => ymd(Math.floor(n / 12), ((n % 12) + 12) % 12, 1);
/** 03/2026: the way the box shows a month. */
export function formatMonth(date: Date): string {
  return `${pad(date.getMonth() + 1)}/${pad(date.getFullYear(), 4)}`;
}
const longMonth = (date: Date, t: DatePickerText) => `${t.months[date.getMonth()]} ${date.getFullYear()}`;

type ParsedMonth = { date: Date } | { error: "format" | "notReal" };
function parseMonthText(input: string): ParsedMonth {
  const s = input.trim();
  const m = /^(\d{1,2})\s*[/.\- ]\s*(\d{4})$/.exec(s) ?? /^(\d{2})(\d{4})$/.exec(s);
  if (!m) return { error: "format" };
  const [mo, y] = [Number(m[1]), Number(m[2])];
  if (mo < 1 || mo > 12 || y < 1000) return { error: "notReal" };
  return { date: ymd(y, mo - 1, 1) };
}
/** Reads a typed month: MM/YYYY, M/YYYY, with / . - or a space, or 6 digits (MMYYYY). Gives the 1st of that month, or null. */
export function parseMonth(input: string): Date | null {
  const r = parseMonthText(input);
  return "date" in r ? r.date : null;
}
type MonthLimits = { min?: Date; max?: Date };
const monthBlocked = (d: Date, { min, max }: MonthLimits) => Boolean((min && monthIndex(d) < monthIndex(min)) || (max && monthIndex(d) > monthIndex(max)));
function checkMonth(text: string, limits: MonthLimits, t: DatePickerText): string | undefined {
  if (!text.trim()) return undefined;
  const r = parseMonthText(text);
  if ("error" in r) return r.error === "format" ? t.errorMonthFormat : t.errorMonthNotReal;
  if (limits.min && monthIndex(r.date) < monthIndex(limits.min)) return t.errorMonthBeforeMin(longMonth(limits.min, t));
  if (limits.max && monthIndex(r.date) > monthIndex(limits.max)) return t.errorMonthAfterMax(longMonth(limits.max, t));
  return undefined;
}

/* A month cell: a third of the calendar's 7 day columns wide, 40 tall, radius-md. The grid is as
   wide as a month of days, so the panel keeps its size. */
const monthGridWidth = "w-[calc(7*var(--rssb-control-md-height))] max-w-full";

/** The year of months in the MonthPicker panel: previous / next year either side of the year, then 12 months, 3 a row. */
function MonthGrid({ value, today, limits, onChoose, t }: { value: Date | null; today: Date | null; limits: MonthLimits; onChoose: (date: Date) => void; t: DatePickerText }) {
  const start = value ?? today ?? PLACEHOLDER;
  const [focused, setFocused] = React.useState(() => monthIndex(start));
  const [year, setYear] = React.useState(() => start.getFullYear());
  const gridRef = React.useRef<HTMLTableElement | null>(null);
  const moveFocus = React.useRef(false);
  const headingId = React.useId();
  const todayIndex = today ? monthIndex(today) : null;

  // Focus the active month after a keyboard move, and once when the panel opens.
  React.useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>('[data-focus-target="true"]')?.focus();
  });
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => gridRef.current?.querySelector<HTMLElement>('[data-focus-target="true"]')?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);

  const goTo = (n: number) => {
    setFocused(n);
    setYear(Math.floor(n / 12));
    moveFocus.current = true;
  };
  const choose = (n: number) => {
    const d = fromIndex(n);
    if (monthBlocked(d, limits)) return;
    onChoose(d);
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!(event.target as HTMLElement).dataset?.month) return;
    const col = ((focused % 12) + 12) % 3;
    const k = event.key;
    let next: number | null = null;
    if (k === "ArrowLeft") next = focused - 1;
    else if (k === "ArrowRight") next = focused + 1;
    else if (k === "ArrowUp") next = focused - 3;
    else if (k === "ArrowDown") next = focused + 3;
    else if (k === "Home") next = focused - col;
    else if (k === "End") next = focused + (2 - col);
    else if (k === "PageUp") next = focused - 12;
    else if (k === "PageDown") next = focused + 12;
    else if (k === "Enter" || k === " ") {
      event.preventDefault();
      choose(focused);
      return;
    }
    if (next === null) return;
    event.preventDefault();
    goTo(next);
  };

  const thisMonthBlocked = today ? monthBlocked(today, limits) : true;
  return (
    <div data-rssb="month-grid" className="flex w-fit max-w-full flex-col gap-12 font-sans">
      <div className="flex flex-col gap-8">
        <div data-part="header" className={cn("flex h-control-md-height items-center justify-between gap-8", monthGridWidth)}>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label={t.previousYear}
            onClick={() => {
              setYear((y) => y - 1);
              setFocused((f) => f - 12);
            }}
          >
            <CalendarIcon name="chevron-left" />
          </Button>
          <h2 id={headingId} aria-live="polite" className={cn("m-0 flex-1 text-center text-caption-bold", colours.heading.fg)}>
            {year}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label={t.nextYear}
            onClick={() => {
              setYear((y) => y + 1);
              setFocused((f) => f + 12);
            }}
          >
            <CalendarIcon name="chevron-right" />
          </Button>
        </div>
        <table ref={gridRef} role="grid" aria-labelledby={headingId} className={cn("table-fixed border-collapse", monthGridWidth)} onKeyDown={onKeyDown}>
          <tbody>
            {Array.from({ length: 4 }, (_, row) => (
              <tr key={row}>
                {Array.from({ length: 3 }, (_, col) => {
                  const n = year * 12 + row * 3 + col;
                  const d = fromIndex(n);
                  const unavailable = monthBlocked(d, limits);
                  const selected = value ? monthIndex(value) === n : false;
                  const current = todayIndex === n;
                  const target = focused === n;
                  return (
                    <td key={col} aria-selected={selected} className="p-0">
                      <button
                        type="button"
                        tabIndex={target ? 0 : -1}
                        data-focus-target={target ? "true" : undefined}
                        data-month={`${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}`}
                        data-selected={selected ? "" : undefined}
                        data-current={current ? "" : undefined}
                        aria-disabled={unavailable || undefined}
                        aria-current={current ? "date" : undefined}
                        aria-label={`${longMonth(d, t)}${unavailable ? `, ${t.unavailable}` : ""}`}
                        onClick={() => {
                          if (unavailable) return;
                          setFocused(n);
                          choose(n);
                        }}
                        onFocus={() => focused !== n && setFocused(n)}
                        className={cn(
                          "relative inline-flex h-control-md-height w-full cursor-pointer select-none items-center justify-center rounded-md border-0 p-0 font-sans outline-none",
                          "transition-colors duration-fast ease-standard motion-reduce:transition-none focus-visible:focus-ring",
                          current ? "text-caption-bold" : "text-caption-medium",
                          selected
                            ? cn(colours.selected.bg, colours.selected.fg, colours.selected.bgHover)
                            : unavailable
                              ? cn("cursor-not-allowed bg-transparent", colours.day.fgDisabled)
                              : cn("bg-transparent", colours.day.fg, colours.day.bgHover),
                        )}
                      >
                        {t.monthsShort[d.getMonth()]}
                        {current ? <span aria-hidden="true" data-part="today-dot" className={cn("absolute bottom-4 left-1/2 size-4 -translate-x-1/2 rounded-full", selected ? "bg-surface" : "bg-primary")} /> : null}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div data-part="footer" className="flex items-center justify-start">
        <Button
          variant="outline"
          size="sm"
          disabled={thisMonthBlocked}
          onClick={() => {
            if (!today) return;
            goTo(monthIndex(today));
            choose(monthIndex(today));
          }}
        >
          {t.thisMonth}
        </Button>
      </div>
    </div>
  );
}

export type MonthPickerProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "required" | "disabled" | "readOnly" | "children" | "placeholder"> & {
  /** The question, a noun phrase in sentence case, always visible above the box ("Contribution period"). */
  label: React.ReactNode;
  /** One short sentence under the box: "For example, 03/2026". The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** The product's error (a required month left empty on submit): "Enter the contribution period". Shown in place of the field's own messages. */
  error?: React.ReactNode;
  /** sm 36, md 40 (default), lg 48: the Button heights. */
  size?: ControlSize;
  /** The chosen month as a Date on its 1st (controlled); null for none. */
  value?: Date | null;
  /** The month at first (uncontrolled). */
  defaultValue?: Date | null;
  /** Called with the 1st of the month when a valid month is typed or picked, and with null when the box is emptied or holds something that is not a month. */
  onChange?: (date: Date | null) => void;
  /** The first month that can be chosen (any day in it). */
  min?: Date;
  /** The last month that can be chosen (this month, for a period already worked). */
  max?: Date;
  /** Sets required and aria-required; the label shows no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)": a filter in a toolbar. */
  hideNecessity?: boolean;
  /** Unavailable: faded, not focusable, not submitted. Say why nearby. */
  disabled?: boolean;
  /** Shown but not editable: no calendar button. */
  readOnly?: boolean;
  /** The form field name: a hidden input submits the month as YYYY-MM. */
  name?: string;
  /** The words, from the translation files; English by default. */
  text?: Partial<DatePickerText>;
};

/** A month and year: a labelled box for MM/YYYY with a calendar button at its end that opens a year of months. */
export const MonthPicker = React.forwardRef<HTMLInputElement, MonthPickerProps>(function MonthPicker(
  { label, hint, error, size = "md", required = false, hideNecessity = false, disabled = false, readOnly = false, id, className, style, ...props },
  ref,
) {
  const [own, setOwn] = React.useState<string | undefined>();
  return (
    <Field label={label} hint={hint} error={error ?? own} required={required} hideNecessity={hideNecessity} disabled={disabled} readOnly={readOnly} controlId={id} className={className} style={style}>
      <MonthControl ref={ref} size={size} onMessage={setOwn} {...props} />
    </Field>
  );
});

type MonthControlProps = Omit<MonthPickerProps, "label" | "hint" | "error" | "required" | "hideNecessity" | "disabled" | "readOnly" | "className" | "style" | "id"> & {
  size: ControlSize;
  onMessage: (message: string | undefined) => void;
};

const MonthControl = React.forwardRef<HTMLInputElement, MonthControlProps>(function MonthControl(
  { size, value: valueProp, defaultValue = null, onChange, min, max, name, text: textProp, onMessage, onBlur, "aria-describedby": describedBy, ...rest },
  ref,
) {
  const field = useFieldControl();
  if (!field) throw new Error("MonthPicker: MonthControl must be inside a Field.");
  const t = useText(textProp);
  const today = useToday();
  const limits = React.useMemo(() => ({ min, max }), [min, max]);
  const [valueState, setValueState] = React.useState<Date | null>(defaultValue ? firstOfMonth(defaultValue) : null);
  const value = valueProp !== undefined ? (valueProp ? firstOfMonth(valueProp) : null) : valueState;
  const [typed, setTyped] = React.useState(() => (value ? formatMonth(value) : ""));
  const [open, setOpen] = React.useState(false);
  const [message, setMessage] = React.useState<string | undefined>();
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const key = value ? formatMonth(value) : "";
  React.useEffect(() => {
    setTyped((cur) => {
      const p = parseMonthText(cur);
      if (value && "date" in p && monthIndex(p.date) === monthIndex(value)) return cur;
      if (!value && cur && ("error" in p || monthBlocked(p.date, limits))) return cur;
      return value ? formatMonth(value) : "";
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const show = (m: string | undefined) => {
    setMessage(m);
    onMessage(m);
    inputRef.current?.setCustomValidity(m ?? "");
  };
  const commit = (date: Date | null) => {
    if (valueProp === undefined) setValueState(date);
    const changed = (date === null) !== (value === null) || (date && value && monthIndex(date) !== monthIndex(value));
    if (changed) onChange?.(date);
  };
  const setRefs = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const action = field.readOnly ? undefined : (
    <PopoverTrigger>
      <FieldAction size={size} icon="calendar" disabled={field.disabled} aria-label={value ? t.changeMonth(longMonth(value, t)) : t.chooseMonth} data-part="calendar-button" />
    </PopoverTrigger>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Anchor asChild>
        <FieldBox size={size} invalid={field.invalid} disabled={field.disabled} readOnly={field.readOnly} action={action}>
          <input
            ref={setRefs}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder={t.monthPlaceholder}
            {...rest}
            id={field.id}
            value={typed}
            required={field.required || undefined}
            aria-required={field.required || undefined}
            aria-invalid={field.invalid || undefined}
            aria-describedby={[field.describedBy, describedBy].filter(Boolean).join(" ") || undefined}
            disabled={field.disabled || undefined}
            readOnly={field.readOnly || undefined}
            data-rssb="month-picker"
            className={fieldControlClasses()}
            onChange={(event) => {
              const next = event.target.value;
              setTyped(next);
              const p = parseMonthText(next);
              commit("date" in p && !monthBlocked(p.date, limits) ? p.date : null);
              if (message) show(checkMonth(next, limits, t));
            }}
            onBlur={(event) => {
              onBlur?.(event);
              const m = checkMonth(typed, limits, t);
              show(m);
              const p = parseMonthText(typed);
              if (!m && "date" in p) setTyped(formatMonth(p.date));
            }}
          />
        </FieldBox>
      </PopoverPrimitive.Anchor>
      {name ? <input type="hidden" name={name} value={value ? `${pad(value.getFullYear(), 4)}-${pad(value.getMonth() + 1)}` : ""} disabled={field.disabled || undefined} /> : null}
      {open ? (
        <CalendarPanel>
          <MonthGrid
            value={value}
            today={today}
            limits={limits}
            t={t}
            onChoose={(date) => {
              commit(date);
              setTyped(formatMonth(date));
              show(undefined);
              setOpen(false);
            }}
          />
        </CalendarPanel>
      ) : null}
    </Popover>
  );
});

/* ---- DateRangePicker -------------------------------------------------------------------------- */

/** A quick choice beside the range calendar: its words and the two dates it sets. */
export type DateRangePreset = { label: string; range: { start: Date; end: Date } };

/**
 * The common presets, counted back from `today`: This month (the 1st to today), Last month, Last 3
 * months and Last 6 months (to today), This year (1 January to today) and Last year. Pass the
 * translated words with `text`. Call it on the client (today is the person's today).
 */
export function dateRangePresets(today: Date, text?: Partial<DatePickerText>): DateRangePreset[] {
  const t = { ...defaultDatePickerText, ...text };
  const d = day(today);
  const y = d.getFullYear();
  const m = d.getMonth();
  return [
    { label: t.thisMonth, range: { start: ymd(y, m, 1), end: d } },
    { label: t.presetLastMonth, range: { start: ymd(y, m - 1, 1), end: ymd(y, m, 0) } },
    { label: t.presetLast3Months, range: { start: addDays(addMonths(d, -3), 1), end: d } },
    { label: t.presetLast6Months, range: { start: addDays(addMonths(d, -6), 1), end: d } },
    { label: t.presetThisYear, range: { start: ymd(y, 0, 1), end: d } },
    { label: t.presetLastYear, range: { start: ymd(y - 1, 0, 1), end: ymd(y - 1, 11, 31) } },
  ];
}

/* A preset row: 36 tall with a mouse (40 on touch), radius-md, caption-medium, starting 12 in. */
const presetBase = cn(
  "inline-flex min-h-control-sm-height items-center rounded-md border-0 px-12 py-8 text-start font-sans text-caption-medium outline-none [@media(pointer:coarse)]:min-h-control-md-height",
  "cursor-pointer transition-colors duration-fast ease-standard motion-reduce:transition-none focus-visible:focus-ring",
  "disabled:cursor-not-allowed disabled:bg-transparent",
);

export type DateRangePickerProps = Omit<React.HTMLAttributes<HTMLFieldSetElement>, "onChange" | "defaultValue"> & {
  /** The question for both dates ("Contribution period", "Dates of sick leave"). */
  legend: React.ReactNode;
  /** One short sentence under the legend: "For example, 01/03/2026 to 31/03/2026". */
  hint?: React.ReactNode;
  /** The product's error for the pair ("Enter the start date of the sick leave"). Shown under both boxes in place of their own messages. */
  error?: React.ReactNode;
  /** sm 36, md 40 (default), lg 48. */
  size?: ControlSize;
  /** The chosen range (controlled). */
  value?: DateRange;
  /** The range at first (uncontrolled). */
  defaultValue?: DateRange;
  /** Called when either date changes; a date that is not valid is null. */
  onChange?: (range: DateRange) => void;
  /** The first date either end can be. */
  min?: Date;
  /** The last date either end can be. */
  max?: Date;
  /** Other dates that cannot be chosen. */
  isDateUnavailable?: (date: Date) => boolean;
  /** Both dates must be answered: no mark. Without it the legend ends with "(Optional)". */
  required?: boolean;
  /** Disables both boxes and the calendar. */
  disabled?: boolean;
  /** 1 (default): weeks start on Monday. 0: Sunday. */
  weekStartsOn?: 0 | 1;
  /** Form field names: hidden inputs submit each date as YYYY-MM-DD ({ start: "from", end: "to" }). */
  names?: { start: string; end: string };
  /** Quick choices in the calendar panel, beside the months from 640 wide and above them below it. dateRangePresets(today) gives the common ones. */
  presets?: DateRangePreset[];
  /** The words, from the translation files; English by default. */
  text?: Partial<DatePickerText>;
};

/**
 * Two dates under one question: Start date and End date boxes side by side (stacked below 640),
 * each with the calendar button. The calendar shows two months on a wide screen; the first day
 * picked is the start, the second the end, and the panel closes. Messages show under both boxes.
 */
export const DateRangePicker = React.forwardRef<HTMLFieldSetElement, DateRangePickerProps>(function DateRangePicker(
  { legend, hint, error, size = "md", value: valueProp, defaultValue, onChange, min, max, isDateUnavailable, required = false, disabled = false, weekStartsOn = 1, names, presets, text: textProp, className, ...props },
  ref,
) {
  const t = useText(textProp);
  const wide = useWide();
  const limits = React.useMemo(() => ({ min, max, isDateUnavailable }), [min, max, isDateUnavailable]);
  const [state, setState] = React.useState<DateRange>(defaultValue ?? { start: null, end: null });
  const value = valueProp ?? state;
  const [typed, setTyped] = React.useState(() => ({ start: value.start ? formatDate(value.start) : "", end: value.end ? formatDate(value.end) : "" }));
  const [messages, setMessages] = React.useState<{ start?: string; end?: string; order?: string }>({});
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState<DateRange>(value);
  const id = React.useId().replace(/:/g, "");
  const ids = { start: `${id}-start`, end: `${id}-end` };
  const anchorRef = React.useRef<HTMLDivElement | null>(null);
  const opener = React.useRef(0);

  const key = `${value.start ? iso(value.start) : ""}|${value.end ? iso(value.end) : ""}`;
  React.useEffect(() => {
    setTyped((cur) => {
      const keep = (which: "start" | "end") => {
        const p = parse(cur[which]);
        const v = value[which];
        if (v && "date" in p && same(p.date, v)) return cur[which];
        if (!v && cur[which] && ("error" in p || blocked(p.date, limits))) return cur[which];
        return v ? formatDate(v) : "";
      };
      return { start: keep("start"), end: keep("end") };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const commit = (next: DateRange) => {
    if (!valueProp) setState(next);
    onChange?.(next);
  };

  const orderOf = (r: DateRange) => (r.start && r.end && before(r.end, r.start) ? t.errorRangeOrder : undefined);
  const own = messages.start ? `${t.startDate}: ${messages.start}` : messages.end ? `${t.endDate}: ${messages.end}` : messages.order;
  const shown = error ?? own;
  const invalidStart = Boolean(error) || Boolean(messages.start);
  const invalidEnd = Boolean(error) || Boolean(messages.end) || Boolean(messages.order);

  const box = (which: "start" | "end") => {
    const inError = which === "start" ? invalidStart : invalidEnd;
    const setText = (next: string) => {
      const p = parse(next);
      const date = "date" in p && !blocked(p.date, limits) ? p.date : null;
      const r = { ...value, [which]: date };
      setTyped((cur) => ({ ...cur, [which]: next }));
      commit(r);
      if (messages[which] || messages.order) setMessages((m) => ({ ...m, [which]: check(next, limits, t), order: orderOf(r) }));
    };
    return (
      <Field key={which} label={which === "start" ? t.startDate : t.endDate} invalid={inError} disabled={disabled} required={required} controlId={ids[which]} className="min-w-0 flex-1">
        <RangeBox
          size={size}
          which={which}
          typed={typed[which]}
          placeholder={t.placeholder}
          open={open}
          panelId={`${id}-panel`}
          buttonLabel={value[which] ? t.changeDate(longDate(value[which] as Date, t)) : t.chooseDate}
          onText={setText}
          onBlurText={() => {
            const m = check(typed[which], limits, t);
            const p = parse(typed[which]);
            if (!m && "date" in p) setTyped((cur) => ({ ...cur, [which]: formatDate(p.date) }));
            setMessages((cur) => ({ ...cur, [which]: m, order: orderOf(value) }));
          }}
          onOpen={() => {
            opener.current = which === "start" ? 0 : 1;
            setDraft(value);
            setOpen((o) => !o);
          }}
        />
      </Field>
    );
  };

  return (
    <Fieldset ref={ref} legend={legend} hint={hint} error={shown} required={required} disabled={disabled} className={className} data-rssb="date-range-picker" {...props}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Anchor asChild>
          <div ref={anchorRef} className="flex flex-col gap-12 sm:flex-row">
            {box("start")}
            {box("end")}
          </div>
        </PopoverPrimitive.Anchor>
        {open ? (
          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Content
              id={`${id}-panel`}
              data-rssb="date-picker-panel"
              role="dialog"
              aria-modal="true"
              aria-label={typeof legend === "string" ? legend : undefined}
              side="bottom"
              align="start"
              sideOffset={8}
              collisionPadding={8}
              className={panel}
              onOpenAutoFocus={(event) => event.preventDefault()}
              onInteractOutside={(event) => {
                // The calendar buttons toggle the panel themselves.
                if (anchorRef.current?.contains(event.target as Node) && (event.target as HTMLElement).closest('[data-part="calendar-button"]')) event.preventDefault();
              }}
              onCloseAutoFocus={(event) => {
                // Back to the calendar button that opened it.
                event.preventDefault();
                anchorRef.current?.querySelectorAll<HTMLElement>('[data-part="calendar-button"]')[opener.current]?.focus();
              }}
            >
              <div className={cn("flex", wide ? "flex-row" : "flex-col")}>
              {presets?.length ? (
                <div
                  role="group"
                  aria-label={t.presets}
                  data-part="presets"
                  className={cn(
                    "flex border-default",
                    wide ? "-my-16 -ms-16 me-16 flex-col gap-2 border-e p-12" : "-mx-16 -mt-16 mb-16 flex-row flex-wrap gap-4 border-b p-12",
                  )}
                >
                  {presets.map((p) => {
                    const on = same(p.range.start, value.start) && same(p.range.end, value.end);
                    const off = Boolean((min && before(p.range.start, min)) || (max && before(max, p.range.end)));
                    return (
                      <button
                        key={p.label}
                        type="button"
                        aria-pressed={on}
                        disabled={off}
                        data-part="preset"
                        className={cn(
                          presetBase,
                          on ? cn(colours.presetOn.bg, colours.presetOn.fg) : cn("bg-transparent", colours.preset.fg, colours.preset.bgHover, colours.preset.fgHover),
                          off && colours.preset.fgDisabled,
                        )}
                        onClick={() => {
                          const r = { start: p.range.start, end: p.range.end };
                          commit(r);
                          setDraft(r);
                          setTyped({ start: formatDate(r.start), end: formatDate(r.end) });
                          setMessages({});
                          setOpen(false);
                        }}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              ) : null}
              <Calendar
                mode="range"
                range={draft}
                min={min}
                max={max}
                isDateUnavailable={isDateUnavailable}
                weekStartsOn={weekStartsOn}
                numberOfMonths={wide ? 2 : 1}
                text={textProp}
                autoFocus
                showToday={false}
                onRangeChange={(r) => {
                  setDraft(r);
                  if (r.start && r.end) {
                    commit(r);
                    setTyped({ start: formatDate(r.start), end: formatDate(r.end) });
                    setMessages({});
                    setOpen(false);
                  }
                }}
              />
              </div>
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        ) : null}
      </Popover>
      {names ? (
        <>
          <input type="hidden" name={names.start} value={value.start ? iso(value.start) : ""} />
          <input type="hidden" name={names.end} value={value.end ? iso(value.end) : ""} />
        </>
      ) : null}
    </Fieldset>
  );
});

/** One box of the range: the typed date and its calendar button, wired to its Field. */
function RangeBox({
  size,
  which,
  typed,
  placeholder,
  open,
  panelId,
  buttonLabel,
  onText,
  onBlurText,
  onOpen,
}: {
  size: ControlSize;
  which: "start" | "end";
  typed: string;
  placeholder: string;
  open: boolean;
  panelId: string;
  buttonLabel: string;
  onText: (text: string) => void;
  onBlurText: () => void;
  onOpen: () => void;
}) {
  const field = useFieldControl();
  if (!field) throw new Error("DateRangePicker: RangeBox must be inside a Field.");
  return (
    <FieldBox
      size={size}
      invalid={field.invalid}
      disabled={field.disabled}
      data-part={which}
      action={
        <FieldAction size={size} icon="calendar" disabled={field.disabled} aria-label={buttonLabel} aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? panelId : undefined} data-part="calendar-button" onClick={onOpen} />
      }
    >
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        id={field.id}
        value={typed}
        required={field.required || undefined}
        aria-required={field.required || undefined}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
        disabled={field.disabled || undefined}
        data-rssb="date-picker"
        className={fieldControlClasses()}
        onChange={(event) => onText(event.target.value)}
        onBlur={onBlurText}
      />
    </FieldBox>
  );
}

/* ---- TimeSlotGroup ---------------------------------------------------------------------------- */

/** One time: its value ("09:30"), what it shows ("09:30"), and whether it is booked. */
export type TimeSlot = { value: string; label: string; unavailable?: boolean };

export type TimeSlotGroupProps = Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange" | "defaultValue" | "children"> & {
  /** The question: "Time". With the date: "Time on Thursday 26 November". */
  legend: React.ReactNode;
  /** One short sentence under the legend: "Each appointment lasts 30 minutes". */
  hint?: React.ReactNode;
  /** The error under the chips: "Choose a time for the appointment". */
  error?: React.ReactNode;
  /** The times of the chosen day, in order. Booked ones have unavailable: true. */
  slots: TimeSlot[];
  /** The chosen time's value (controlled); null for none. */
  value?: string | null;
  /** The time at first (uncontrolled). */
  defaultValue?: string | null;
  /** Called with the chosen time's value. */
  onChange?: (value: string) => void;
  /** The radio group's name, submitted with the form. Generated when left out. */
  name?: string;
  /** A time must be chosen: no mark. Without it the legend ends with "(Optional)". */
  required?: boolean;
  /** Disables every time. */
  disabled?: boolean;
};

/**
 * The times of one day as radio chips, 3 a row, 40 tall (radius-md). A native radio group inside
 * a Fieldset: Tab enters at the chosen time (else the first), arrow keys move and choose; booked
 * times are disabled and skipped. The chosen chip is bg-primary with text-on-primary.
 */
export const TimeSlotGroup = React.forwardRef<HTMLFieldSetElement, TimeSlotGroupProps>(function TimeSlotGroup(
  { legend, hint, error, slots, value: valueProp, defaultValue = null, onChange, name, required = false, disabled = false, className, ...props },
  ref,
) {
  const auto = React.useId().replace(/:/g, "");
  const group = name ?? `${auto}-time`;
  const [state, setState] = React.useState<string | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : state;
  return (
    <Fieldset ref={ref} legend={legend} hint={hint} error={error} required={required} disabled={disabled} legendStyle="label" className={className} data-rssb="time-slot-group" {...props}>
      <div className="grid grid-cols-3 gap-8">
        {slots.map((s) => {
          const on = value === s.value;
          const off = disabled || Boolean(s.unavailable);
          return (
            <label key={s.value} data-part="slot" data-selected={on ? "" : undefined} data-unavailable={s.unavailable ? "" : undefined} className="relative block min-w-0">
              <input
                type="radio"
                name={group}
                value={s.value}
                checked={on}
                disabled={off}
                required={required || undefined}
                aria-invalid={error ? true : undefined}
                onChange={() => {
                  if (valueProp === undefined) setState(s.value);
                  onChange?.(s.value);
                }}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex h-control-md-height items-center justify-center rounded-md border px-8 text-caption-medium font-sans",
                  "transition-colors duration-fast ease-standard motion-reduce:transition-none peer-focus-visible:focus-ring",
                  off
                    ? cn("cursor-not-allowed line-through", colours.slot.bgDisabled, colours.slot.fgDisabled, colours.slot.borderDisabled)
                    : on
                      ? cn("cursor-pointer", colours.slotOn.bg, colours.slotOn.fg, colours.slotOn.border)
                      : cn("cursor-pointer hover:border-primary", colours.slot.bg, colours.slot.fg, error ? "border-error" : colours.slot.border),
                )}
              >
                {s.label}
              </span>
            </label>
          );
        })}
      </div>
    </Fieldset>
  );
});
