# Slot picker: rules for agents

Book an appointment: choose a day with free times in the Calendar, then one of its times. Facts (props, values, tokens) are in [slot-picker.spec.json](slot-picker.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/slot-picker.tsx` to `components/ui/slot-picker.tsx` unchanged (beside `date-picker.tsx`, `field.tsx` and their files), then:

```tsx
"use client";
import * as React from "react";
import type { TimeSlot } from "@/components/ui/date-picker";
import { SlotPicker, type SlotPickerValue } from "@/components/ui/slot-picker";

export function Appointment({ freeTimes }: { freeTimes: (date: Date) => TimeSlot[] }) {
  const [value, setValue] = React.useState<SlotPickerValue>({ date: null, time: null });
  return <SlotPicker legend="When can you come?" hint="Each appointment lasts 30 minutes" required getSlots={freeTimes} min={new Date()} value={value} onChange={setValue} />;
}
```

## Rules

1. **For booking a time with RSSB:** a medical board assessment, a life-certificate visit, an inspector's visit. A date someone recalls is a DatePicker; a time they recall is a TimeInput.
2. **The times come from the booking service** through `getSlots(date)`, in order. Booked times stay in the list with `unavailable: true`, so people see the day is busy; never drop them.
3. **Close what cannot be booked:** `min` (usually tomorrow), `max` (the end of the booking window) and `isDateUnavailable` for weekends and holidays. Full days close themselves.
4. **Say how long and what to bring** in `hint` ("Each assessment lasts 30 minutes. Bring your National ID").
5. **Check on submit:** no day is "Choose a date for the assessment"; a day without a time is "Choose a time on 26 November". Show it as `error`; never disable the Book button.
6. **On a record's page, book in a Modal lg;** as a step of an application, put it on the page. After booking, say when and where on a Confirmation.
7. **Words from the translation files:** `text` for the prompt, the times' legend and the free count and `calendarText` for the month and day names (the times' legend writes the chosen day with them).

## Good examples

### Medical board assessment on a page

```tsx
"use client";
import * as React from "react";
import type { TimeSlot } from "@/components/ui/date-picker";
import { SlotPicker, type SlotPickerValue } from "@/components/ui/slot-picker";

const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

export function MedicalBoard({ freeTimes, tomorrow }: { freeTimes: (date: Date) => TimeSlot[]; tomorrow: Date }) {
  const [value, setValue] = React.useState<SlotPickerValue>({ date: null, time: null });
  return (
    <SlotPicker
      legend="When can you come to the medical board?"
      hint="Each assessment lasts 30 minutes, at RSSB Kacyiru. Bring your National ID and medical reports"
      required
      name="assessment"
      getSlots={freeTimes}
      min={tomorrow}
      isDateUnavailable={weekend}
      value={value}
      onChange={setValue}
    />
  );
}
```

### The error after Book

```tsx
"use client";
import type { TimeSlot } from "@/components/ui/date-picker";
import { SlotPicker } from "@/components/ui/slot-picker";

export function WithError({ freeTimes, tomorrow }: { freeTimes: (date: Date) => TimeSlot[]; tomorrow: Date }) {
  return <SlotPicker legend="When can you come?" required getSlots={freeTimes} min={tomorrow} error="Choose a date for the appointment" />;
}
```

### A booking window

```tsx
"use client";
import type { TimeSlot } from "@/components/ui/date-picker";
import { SlotPicker } from "@/components/ui/slot-picker";

export function InspectorVisit({ freeTimes, from, until }: { freeTimes: (date: Date) => TimeSlot[]; from: Date; until: Date }) {
  return <SlotPicker legend="When can the inspector visit?" hint="Within 10 working days of the report" required getSlots={freeTimes} min={from} max={until} />;
}
```

### In Kinyarwanda

```tsx
"use client";
import type { TimeSlot } from "@/components/ui/date-picker";
import { SlotPicker } from "@/components/ui/slot-picker";

export function SlotPickerRw({ freeTimes, tomorrow }: { freeTimes: (date: Date) => TimeSlot[]; tomorrow: Date }) {
  return (
    <SlotPicker
      lang="rw"
      legend="Ni ryari wazaza?"
      required
      getSlots={freeTimes}
      min={tomorrow}
      text={{ dateLabel: "Itariki y'isuzuma", timeLegend: (day) => `Isaha: ${day}`, chooseDate: "Banza uhitemo itariki urebe amasaha" }}
      calendarText={{ months: ["Mutarama", "Gashyantare", "Werurwe", "Mata", "Gicurasi", "Kamena", "Nyakanga", "Kanama", "Nzeri", "Ukwakira", "Ugushyingo", "Ukuboza"] }}
    />
  );
}
```

## Bad examples, with the fix

### Times as a prop the picker does not have

```tsx bad unknown-prop
"use client";
import { SlotPicker } from "@/components/ui/slot-picker";

export function Fixed() {
  return <SlotPicker legend="When can you come?" times={["08:30", "09:00"]} getSlots={() => []} />;
}
```

Fix: give the times through `getSlots(date)`, from the booking service, with booked ones `unavailable`.

### A restyled chip colour

```tsx bad colour-literal
"use client";
import type { TimeSlot } from "@/components/ui/date-picker";
import { SlotPicker } from "@/components/ui/slot-picker";

export function Coloured({ freeTimes }: { freeTimes: (date: Date) => TimeSlot[] }) {
  return <SlotPicker legend="When can you come?" getSlots={freeTimes} className="[&_label]:bg-[#e8f0fe]" />;
}
```

Fix: leave the look to the component; `className` is layout only.

### Booked times dropped from the list (review only)

```tsx bad
"use client";
import type { TimeSlot } from "@/components/ui/date-picker";
import { SlotPicker } from "@/components/ui/slot-picker";

export function Dropped({ freeTimes }: { freeTimes: (date: Date) => TimeSlot[] }) {
  return <SlotPicker legend="When can you come?" getSlots={(d) => freeTimes(d).filter((s) => !s.unavailable)} />;
}
```

Fix: pass every time and mark the booked ones `unavailable`; the list shows how busy the day is.
