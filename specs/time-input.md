# Time input: rules for agents

A labelled time of day, typed as HH:MM on the 24-hour clock, with a clock icon at the start of the box. The value is "HH:MM". Facts (props, values, tokens) are in [time-input.spec.json](time-input.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/time-input.tsx` to `components/ui/time-input.tsx` unchanged (it needs the RSSB Field and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { TimeInput } from "@/components/ui/time-input";

export function Example() {
  return <TimeInput label="Time of the accident" required name="accidentTime" />;
}
```

## Rules

1. **A time people recall or copy is a TimeInput** (an accident, an admission, a payment). The free times of an appointment are a `TimeSlotGroup` beside the `Calendar` (date-picker).
2. **Always the 24-hour clock.** There is no AM / PM; the box reads 14:30, 1430, 9h30 and 9.30 and rewrites them as HH:MM.
3. **A date and a time together:** a `DatePicker` then the TimeInput, side by side from 640, stacked below.
4. **Two times under one question** (working hours) sit in a `Fieldset` with the labels Starts and Ends.
5. **Set the limits** with `min` and `max` ("HH:MM") and say them in the hint.
6. **Messages say what to do:** "Enter the time of the accident", never "Invalid time".
7. **Never restyle.** `className` is layout only; sizes are `sm`, `md` (default) and `lg`.

## Good examples

### Time of an accident

```tsx
import { TimeInput } from "@/components/ui/time-input";

export function AccidentTime() {
  return <TimeInput label="Time of the accident" hint="Use the 24-hour clock, for example 14:30" required name="accidentTime" />;
}
```

### Opening hours as limits

```tsx
import { TimeInput } from "@/components/ui/time-input";

export function VisitTime() {
  return <TimeInput label="Time of your visit" hint="Our branches are open from 07:00 to 17:00" min="07:00" max="17:00" required name="visitTime" />;
}
```

### Date and time of a work accident

```tsx
import { DatePicker } from "@/components/ui/date-picker";
import { TimeInput } from "@/components/ui/time-input";

export function AccidentDateTime() {
  return (
    <div className="grid gap-16 sm:grid-cols-2">
      <DatePicker label="Date of the accident" required max={new Date()} name="accidentDate" />
      <TimeInput label="Time of the accident" required name="accidentTime" />
    </div>
  );
}
```

### Working hours

```tsx
import { Fieldset } from "@/components/ui/field";
import { TimeInput } from "@/components/ui/time-input";

export function WorkingHours() {
  return (
    <Fieldset legend="Working hours">
      <div className="grid gap-16 sm:grid-cols-2">
        <TimeInput label="Starts" defaultValue="08:00" required name="startsAt" />
        <TimeInput label="Ends" defaultValue="17:00" required name="endsAt" />
      </div>
    </Fieldset>
  );
}
```

## Bad examples, with the fix

### A native time input

```tsx bad raw-element
export function AccidentTime() {
  return <input type="time" name="accidentTime" />;
}
```

Fix: `<TimeInput label="Time of the accident" name="accidentTime" />`. Native time inputs show AM / PM in some browsers and have no RSSB label, hint or error.

### A 12-hour clock

```tsx bad unknown-prop
import { TimeInput } from "@/components/ui/time-input";

export function ShiftStart() {
  return <TimeInput label="Start of shift" hourCycle={12} />;
}
```

Fix: leave it out; RSSB times are always on the 24-hour clock.

### Appointment times typed (review only)

A TimeInput for booking a branch appointment. Fix: a `Calendar` with a `TimeSlotGroup` of the free times, so nobody types a time that is already taken.
