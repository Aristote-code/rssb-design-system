# Date picker: rules for agents

A labelled date field: people type the date as DD/MM/YYYY or pick it from a calendar that opens from the button at the end of the box. `DateRangePicker` takes two dates under one question (with `presets` for the usual periods), `MonthPicker` takes a month and year, `Calendar` is the month grid on its own, and `TimeSlotGroup` lists the times of a chosen day. Facts (props, values, tokens) are in [date-picker.spec.json](date-picker.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/date-picker.tsx` to `components/ui/date-picker.tsx` unchanged (it needs `@radix-ui/react-popover`, `docs/lib/cn.ts`, the RSSB Field, Button, Popover and Icon, `tokens.css` and the RSSB preset), then:

```tsx
import { DatePicker } from "@/components/ui/date-picker";

export function Example() {
  return <DatePicker label="Date of the incident" required max={new Date()} name="incidentDate" />;
}
```

## Rules

1. **Typing always works.** The box takes DD/MM/YYYY (also D/M/YYYY, dots, dashes or 8 digits); the calendar is an extra. Never make the calendar the only way in.
2. **Set the limits.** `max={new Date()}` for dates in the past (birth, incident, employment), `min={new Date()}` for dates in the future (appointments). Other days that cannot be chosen go in `isDateUnavailable`, and the hint says why.
3. **One question, one component.** Two dates that make one period are a `DateRangePicker`, never two DatePickers side by side.
4. **Messages say what to do.** The field checks the format, a real date and the limits when focus leaves the box; pass `error` for what only the product knows (a required date left empty on submit: "Enter your date of birth"). Never "Invalid date".
5. **Dates of birth:** give an example in the hint ("For example, 27/03/1985") and `defaultMonth` near the likely year.
6. **Appointments:** an inline `Calendar` beside a `TimeSlotGroup` of the chosen day's times, in a Modal lg or on a page. Booked times stay in the list as `unavailable`.
7. **Never restyle.** `className` is for layout only; sizes are `sm`, `md` (default) and `lg`.
8. **A month is a MonthPicker.** A contribution period or a declaration month is typed as MM/YYYY or picked from a year of months; never a DatePicker on the 1st.
9. **Presets for repeated periods.** When people mostly ask for the same ranges (statements, reports), pass `presets={dateRangePresets(today)}` or your own `{ label, range }` list, six at most.
10. **Times:** the free times of an appointment are a `TimeSlotGroup`; a time someone recalls (an accident) is a TimeInput beside the DatePicker.
11. **Translations.** `text` translates every word: months, weekdays, the format letters, the button names and the messages.

## Good examples

### Date of birth

```tsx
import { DatePicker } from "@/components/ui/date-picker";

export function DateOfBirth() {
  return <DatePicker label="Date of birth" hint="For example, 27/03/1985" required max={new Date()} defaultMonth={new Date(1990, 0, 1)} name="dateOfBirth" />;
}
```

### Incident date within the last year

```tsx
import { DatePicker } from "@/components/ui/date-picker";

const today = new Date();
const yearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());

export function IncidentDate() {
  return <DatePicker label="Date of the incident" hint="Within the last 12 months" required min={yearAgo} max={today} />;
}
```

### Weekdays only

```tsx
import { DatePicker } from "@/components/ui/date-picker";

const weekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

export function VisitDate() {
  return <DatePicker label="Visit date" hint="Our offices are open Monday to Friday" required min={new Date()} isDateUnavailable={weekend} />;
}
```

### Contribution period

```tsx
import { DateRangePicker } from "@/components/ui/date-picker";

export function ContributionPeriod() {
  return <DateRangePicker legend="Contribution period" hint="For example, 01/03/2026 to 31/03/2026" required max={new Date()} names={{ start: "from", end: "to" }} />;
}
```

### Appointment date and time

```tsx
"use client";

import * as React from "react";
import { Calendar, TimeSlotGroup } from "@/components/ui/date-picker";

const slots = [
  { value: "08:30", label: "08:30" },
  { value: "09:00", label: "09:00", unavailable: true },
  { value: "09:30", label: "09:30" },
];

export function AppointmentTime() {
  const [date, setDate] = React.useState<Date | null>(null);
  const [time, setTime] = React.useState<string | null>(null);
  return (
    <div className="flex flex-col gap-24 sm:flex-row">
      <Calendar label="Appointment date" value={date} onChange={setDate} min={new Date()} />
      {date ? <TimeSlotGroup legend="Time" hint="Each appointment lasts 30 minutes" required slots={slots} value={time} onChange={setTime} /> : null}
    </div>
  );
}
```

### Required, checked on submit

```tsx
"use client";

import * as React from "react";
import { DatePicker } from "@/components/ui/date-picker";

export function PensionStart({ submitted }: { submitted: boolean }) {
  const [date, setDate] = React.useState<Date | null>(null);
  return (
    <DatePicker
      label="Pension start date"
      hint="The first day of a month"
      required
      value={date}
      onChange={setDate}
      isDateUnavailable={(d) => d.getDate() !== 1}
      error={submitted && !date ? "Enter the date your pension should start" : undefined}
    />
  );
}
```

### French

```tsx
import { DatePicker } from "@/components/ui/date-picker";

export function FrenchDate() {
  return (
    <DatePicker
      label="Date de naissance"
      required
      max={new Date()}
      text={{ placeholder: "JJ/MM/AAAA", chooseDate: "Choisir une date", previousMonth: "Mois précédent", nextMonth: "Mois suivant", today: "Aujourd'hui" }}
    />
  );
}
```

### Contribution month

```tsx
import { MonthPicker } from "@/components/ui/date-picker";

export function ContributionMonth() {
  return <MonthPicker label="Contribution period" hint="For example, 03/2026" required max={new Date()} name="period" />;
}
```

### Statement period with presets

```tsx
import * as React from "react";
import { DateRangePicker, dateRangePresets, type DateRange } from "@/components/ui/date-picker";

export function StatementPeriod() {
  const [range, setRange] = React.useState<DateRange>({ start: null, end: null });
  const [today] = React.useState(() => new Date());
  return <DateRangePicker legend="Statement period" required value={range} onChange={setRange} max={today} presets={dateRangePresets(today)} />;
}
```

## Bad examples, with the fix

### A native date input

```tsx bad raw-element
export function DateOfBirth() {
  return <input type="date" name="dateOfBirth" />;
}
```

Fix: `<DatePicker label="Date of birth" />`. Native date inputs differ by browser, show the US order in some, and have no RSSB label, hint or error.

### Restyled box

```tsx bad colour-literal
import { DatePicker } from "@/components/ui/date-picker";

export function Restyled() {
  return <DatePicker label="Payment date" className="bg-[#f4f3ff]" />;
}
```

Fix: leave colours to the component; `className` is layout only.

### A format prop

```tsx bad unknown-prop
import { DatePicker } from "@/components/ui/date-picker";

export function UsFormat() {
  return <DatePicker label="Payment date" format="MM/DD/YYYY" />;
}
```

Fix: the format is always DD/MM/YYYY; `text.placeholder` only translates its letters.

### A month as a day

```tsx bad unknown-prop
import { DatePicker } from "@/components/ui/date-picker";

export function Period() {
  return <DatePicker label="Contribution period" view="month" />;
}
```

Fix: `<MonthPicker label="Contribution period" />`.

### Two date pickers for one period (review only)

A "From" DatePicker and a "To" DatePicker side by side for a contribution period. Fix: one `DateRangePicker` with a legend, so the pair is one question and the end is checked against the start.
