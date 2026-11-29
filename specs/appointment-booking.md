# Appointment booking: rules for agents

A pattern, not a component: someone books a time to be seen (a medical board assessment, a life certificate visit, an inspector's visit). It uses layout **L5 Form or wizard** ([Page layouts](../docs/app/components/page-layouts/page.tsx)), short, on one page, inside the [App shell](app-shell.md), built from [PageHeader](page-header.md), [Select](select.md) (where), [SlotPicker](slot-picker.md) (when), [Textarea](textarea.md), [Checkbox](checkbox.md), a sticky [ActionFooter](action-footer.md) and the [Confirmation](confirmation.md). Live page: `/components/appointment-booking`.

**The decisions this page settles:** one SlotPicker for the day and the time, never free text; where comes before when; Book always works and the SlotPicker carries the error; taken times stay visible; the result is a Confirmation with the reference, not a Toast; changing an existing booking may use a Modal (lg) from the record, a first booking is a page.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't ask for the day and the time in an Input, a TimeInput or two separate pickers: one SlotPicker shows only times that can be booked. | lint | `pattern/booking-free-text-time` |
| Don't leave `min` out: nobody books today or a day that has passed; `min` is the first bookable day. | lint | `pattern/booking-no-min` |
| Don't offer days the place is closed: weekends and public holidays go in the closed-days function (isDateUnavailable). | lint | `pattern/booking-closed-days` |
| Don't remove taken times from the list: they stay, unavailable, so the person sees the day is busy and why a time is missing. | review | `pattern/booking-hidden-taken` |
| Don't disable Book until a time is chosen: Book always works, and the SlotPicker shows "Choose a time for the assessment". | lint | `pattern/booking-disabled-book` |
| Don't book without saying where, how long and what to bring: in the header's description, the hint or an Alert above the SlotPicker. | review | `pattern/booking-no-where` |
| Don't ask for the time before the place when the place decides the free times: where first, then when, and a new place clears the chosen time. | review | `pattern/booking-place-after-time` |
| Don't clear the whole choice when a time is taken while the person chose: the date stays, the time is cleared, and the error says to choose another. | render | `pattern/booking-lost-date` |
| Don't confirm a booking with a Toast alone: the Confirmation shows the reference, the day, the time, the place and how the person will be reminded. | review | `pattern/booking-toast-only` |
| Don't start a first booking in a Modal from a list: booking is a page; only changing the time of an existing booking may use a Modal (size lg) from the record. | review | `pattern/booking-modal-first-booking` |
| Don't write "2:30 PM" or "12/10": times are 24-hour ("14:30") and dates name the day ("Thursday 10 December"). | review | `pattern/booking-time-format` |
| Don't cancel an appointment in one click: Cancel the assessment opens a Modal that says what happens, with a `destructive-confirm` Button. | review | `pattern/booking-cancel-unasked` |

## Do's

- Ask where first when the place changes the free times; one Select of places.
- Say the length, the place and what to bring before the person chooses.
- Show an existing booking at the top, with the way to change or cancel it, instead of a second booking form.
- Send an SMS with the reference and remind the person the day before; say so on the Confirmation.
- Let staff add a note for the people who will see the member; say who reads it.

## Anatomy

1. **PageHeader**: The way back to where the booking started (the case, Claims), the title with the verb (Book a medical board assessment) and the length in the description.
2. **Alert (info), optional**: What to bring, on the member's own booking.
3. **Select (where)**: Only when there is more than one place; it comes before the SlotPicker and a change clears the time.
4. **SlotPicker**: The day (calendar with min, max and closed days) and the free times as chips; taken times unavailable.
5. **Textarea, Checkbox (staff)**: A note for the board, and the SMS to the member, checked by default.
6. **Card (staff, beside the form)**: Who the booking is for: a DescriptionList with the name, number, phone and what to bring.
7. **ActionFooter (sticky)**: Cancel (outline) and Book assessment (primary); on a phone Book alone with the result in start.
8. **Confirmation**: Replaces the form once booked: the reference, the day, the time and place, the reminders, Back to the case.

## States

| State | What the screen shows |
|---|---|
| Loading | A Skeleton where the calendar and the times will be; the form above it is ready. |
| Empty | No free time in the booking window: an EmptyState with NoAppointmentsIllustration, when times open, and a way out (Call me when a time is free). |
| No results | A day with no free time: the SlotPicker says so under the calendar and the person picks another day. Nothing else changes. |
| Error | The time was taken while the person chose: an assertive Alert, the date kept, the time cleared, the SlotPicker's error. |
| Permission denied | Someone who may not book for this case: an EmptyState with NoAccessIllustration naming who can. |
| Already booked | An Alert with the day, time, place and reference, and Change the time or Cancel the assessment. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | The form and the member Card side by side; the SlotPicker puts the calendar beside the times. |
| 640 to 1023 | The member Card moves above the form; the SlotPicker stacks the times under the calendar. |
| Below 640 | One column; the footer holds Book alone, full width, with the result above it. |

## Writing

- The title is the verb and the thing: "Book a medical board assessment", "Book your life certificate visit".
- Errors name what is missing: "Choose a date for the assessment", then "Choose a time for the assessment".
- Days name the weekday: "Thursday 10 December"; times are 24-hour: "09:30".
- The Confirmation title is the result: "Assessment booked", never "Success".
- Kinyarwanda weekday and month names run longer: the time chips wrap; never shorten a day name.

## Accessibility

- The SlotPicker is one fieldset with its legend; the calendar and the chips are reachable by keyboard, and taken times are announced as unavailable.
- The error is linked to the SlotPicker and read when Book is pressed; the taken-time Alert is assertive.
- The result of Book on a phone is a status region beside the button.
- The Confirmation's title takes focus when it replaces the form.

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "schedule a medical board appointment" | Appointment booking: PageHeader with the way back to the case, Select of places, SlotPicker, note, sticky footer, Confirmation. |
| "let pensioners book a life certificate visit" | Appointment booking for the member on a phone, linked from the Single-task flow when a photo will not do. |
| "book an inspector visit to an employer" | Appointment booking with min and max for the visit window (10 working days). |
| "reschedule an appointment" | From the record: an Alert with the booking and Change the time; the SlotPicker in a Modal (lg) with the date kept. |
| "calendar for booking a branch visit" | Appointment booking: one SlotPicker, never a hand-built calendar or a list of time Buttons. |

## Good examples

### The booking form

```tsx
"use client";
import * as React from "react";
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";
import type { TimeSlot } from "@/components/ui/date-picker";
import { SlotPicker, type SlotPickerValue } from "@/components/ui/slot-picker";

const closed = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

export function BookAssessment({ freeTimes, tomorrow }: { freeTimes: (date: Date) => TimeSlot[]; tomorrow: Date }) {
  const [value, setValue] = React.useState<SlotPickerValue>({ date: null, time: null });
  const [error, setError] = React.useState<string>();
  return (
    <form
      noValidate
      className="flex flex-col gap-24"
      onSubmit={(e) => {
        e.preventDefault();
        setError(!value.date ? "Choose a date for the assessment" : !value.time ? "Choose a time for the assessment" : undefined);
      }}
    >
      <SlotPicker legend="When can you come?" hint="30 minutes at RSSB Kacyiru. Bring your National ID" required getSlots={freeTimes} min={tomorrow} isDateUnavailable={closed} value={value} onChange={setValue} error={error} />
      <ActionFooter position="sticky">
        <Button type="button" variant="outline">Cancel</Button>
        <Button type="submit">Book assessment</Button>
      </ActionFooter>
    </form>
  );
}
```

### Where first, when the place decides the times

```tsx
import { Select, SelectItem } from "@/components/ui/select";

export function Place({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Select required label="Where" hint="The free times change with the place." value={value} onValueChange={onChange}>
      <SelectItem value="kacyiru">RSSB Kacyiru, Kigali</SelectItem>
      <SelectItem value="huye">RSSB branch, Huye</SelectItem>
    </Select>
  );
}
```

### Booked

```tsx
import { Button } from "@/components/ui/button";
import { Confirmation } from "@/components/ui/confirmation";

export function Booked() {
  return (
    <Confirmation
      title="Assessment booked"
      description="Uwimana Claudine is expected at RSSB Kacyiru on Thursday 10 December at 09:30."
      reference="APT-2026-01187"
      nextSteps={["She gets an SMS now and a reminder the day before."]}
      actions={<Button asChild><a href="/cases/INV-2026-0087">Back to the case</a></Button>}
    />
  );
}
```

### An existing booking, with the way to change it

```tsx
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function AlreadyBooked() {
  return (
    <Alert variant="info" title="Assessment booked for Thursday 10 December at 09:30" actions={<Button size="sm" variant="link">Change the time</Button>}>
      At RSSB Kacyiru, Kigali. Reference APT-2026-01187.
    </Alert>
  );
}
```

## Bad examples, with the fix

### A date and a time as text, Book disabled

```tsx bad raw-element
export function Wrong() {
  return (
    <form>
      <input type="date" />
      <input type="time" />
      <button disabled>Book</button>
    </form>
  );
}
```

Fix: one SlotPicker with `min` and the closed days; Book always works and the SlotPicker shows the error (`pattern/booking-free-text-time`, `pattern/booking-disabled-book`).

### Confirmed with a Toast (review only)

```tsx bad
import { Toast } from "@/components/ui/toast";

export function Done() {
  return <Toast variant="success" title="Booked!" />;
}
```

Fix: the Confirmation with the reference, the day, the time, the place and the reminder (`pattern/booking-toast-only`).
