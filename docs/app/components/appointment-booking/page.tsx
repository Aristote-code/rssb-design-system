import type { Metadata } from "next";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code } from "@/components/docs/Typography";
import { Phone, Screen } from "../_patterns/shell";
import { MedicalBoardBooking } from "./_examples/desktop";
import { MemberBookingPhone } from "./_examples/phone";
import { BookingAlreadyBooked, BookingLoading, BookingNoAccess, BookingNoTimes, BookingTaken } from "./_examples/states";

export const metadata: Metadata = { title: "Appointment booking" };

const ID = "appointment-booking";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "Appointment booking",
  purpose: "Someone books a time to be seen: a medical board assessment, a life certificate visit, an inspector's visit.",
  layout: { code: "L5", name: "Form or wizard", anchor: "l5-form" },
  examples: [
    {
      id: "officer",
      title: "Staff: booking an assessment for a member at 1280",
      notes: [
        "A short form on one page: where (it decides the free times), when (one SlotPicker), a note and the SMS. The member's details sit beside the form so the officer can read the phone number to them.",
        "Press Book assessment without a time: the SlotPicker shows the error. Choose a day and a time, then Book: the page becomes the Confirmation with the reference.",
      ],
      code: src("desktop"),
      render: (
        <ExampleWidth id="officer" width="full">
          <Screen id="booking-desktop" variant="staff" current="queue">
            <MedicalBoardBooking />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "member-phone",
      title: "Member: booking their own assessment at 390",
      notes: ["What to bring comes first; the calendar sits over the times; Book stays in the sticky footer with the result beside it."],
      code: src("phone"),
      render: (
        <ExampleWidth id="member-phone" width="form">
          <Phone id="booking-phone" variant="member" current="claims">
            <MemberBookingPhone />
          </Phone>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/booking-free-text-time", check: "lint", text: <>Don&apos;t ask for the day and the time in an Input, a TimeInput or two separate pickers: one SlotPicker shows only times that can be booked.</> },
    { rule: "pattern/booking-no-min", check: "lint", text: <>Don&apos;t leave <Code>min</Code> out: nobody books today or a day that has passed; <Code>min</Code> is the first bookable day.</> },
    { rule: "pattern/booking-closed-days", check: "lint", text: <>Don&apos;t offer days the place is closed: weekends and public holidays go in <Code>isDateUnavailable</Code>.</> },
    { rule: "pattern/booking-hidden-taken", check: "review", text: <>Don&apos;t remove taken times from the list: they stay, unavailable, so the person sees the day is busy and why a time is missing.</> },
    { rule: "pattern/booking-disabled-book", check: "lint", text: <>Don&apos;t disable Book until a time is chosen: Book always works, and the SlotPicker shows &quot;Choose a time for the assessment&quot;.</> },
    { rule: "pattern/booking-no-where", check: "review", text: <>Don&apos;t book without saying where, how long and what to bring: in the header&apos;s description, the hint or an Alert above the SlotPicker.</> },
    { rule: "pattern/booking-place-after-time", check: "review", text: <>Don&apos;t ask for the time before the place when the place decides the free times: where first, then when, and a new place clears the chosen time.</> },
    { rule: "pattern/booking-lost-date", check: "render", text: <>Don&apos;t clear the whole choice when a time is taken while the person chose: the date stays, the time is cleared, and the error says to choose another.</> },
    { rule: "pattern/booking-toast-only", check: "review", text: <>Don&apos;t confirm a booking with a Toast alone: the Confirmation shows the reference, the day, the time, the place and how the person will be reminded.</> },
    { rule: "pattern/booking-modal-first-booking", check: "review", text: <>Don&apos;t start a first booking in a Modal from a list: booking is a page; only changing the time of an existing booking may use a Modal (size lg) from the record.</> },
    { rule: "pattern/booking-time-format", check: "review", text: <>Don&apos;t write &quot;2:30 PM&quot; or &quot;12/10&quot;: times are 24-hour (&quot;14:30&quot;) and dates name the day (&quot;Thursday 10 December&quot;).</> },
    { rule: "pattern/booking-cancel-unasked", check: "review", text: <>Don&apos;t cancel an appointment in one click: Cancel the assessment opens a Modal that says what happens, with a <Code>destructive-confirm</Code> Button.</> },
  ],
  dos: [
    "Ask where first when the place changes the free times; one Select of places.",
    "Say the length, the place and what to bring before the person chooses.",
    "Show an existing booking at the top, with the way to change or cancel it, instead of a second booking form.",
    "Send an SMS with the reference and remind the person the day before; say so on the Confirmation.",
    "Let staff add a note for the people who will see the member; say who reads it.",
  ],
  anatomy: [
    { part: "PageHeader", what: "The way back to where the booking started (the case, Claims), the title with the verb (Book a medical board assessment) and the length in the description." },
    { part: "Alert (info), optional", what: "What to bring, on the member's own booking." },
    { part: "Select (where)", what: "Only when there is more than one place; it comes before the SlotPicker and a change clears the time." },
    { part: "SlotPicker", what: "The day (calendar with min, max and closed days) and the free times as chips; taken times unavailable." },
    { part: "Textarea, Checkbox (staff)", what: "A note for the board, and the SMS to the member, checked by default." },
    { part: "Card (staff, beside the form)", what: "Who the booking is for: a DescriptionList with the name, number, phone and what to bring." },
    { part: "ActionFooter (sticky)", what: "Cancel (outline) and Book assessment (primary); on a phone Book alone with the result in start." },
    { part: "Confirmation", what: "Replaces the form once booked: the reference, the day, the time and place, the reminders, Back to the case." },
  ],
  states: [
    { state: "Loading", what: "A Skeleton where the calendar and the times will be; the form above it is ready.", example: { id: "state-loading", title: "Loading free times", code: src("states", "BookingLoading"), render: <ExampleWidth id="state-loading" width="form"><BookingLoading /></ExampleWidth> } },
    { state: "Empty", what: "No free time in the booking window: an EmptyState with NoAppointmentsIllustration, when times open, and a way out (Call me when a time is free).", example: { id: "state-empty", title: "No free times", code: src("states", "BookingNoTimes"), render: <ExampleWidth id="state-empty" width="form"><BookingNoTimes /></ExampleWidth> } },
    { state: "No results", what: "A day with no free time: the SlotPicker says so under the calendar and the person picks another day. Nothing else changes." },
    { state: "Error", what: "The time was taken while the person chose: an assertive Alert, the date kept, the time cleared, the SlotPicker's error.", example: { id: "state-error", title: "The time was just taken", code: src("states", "BookingTaken"), render: <ExampleWidth id="state-error" width="form"><BookingTaken /></ExampleWidth> } },
    { state: "Permission denied", what: "Someone who may not book for this case: an EmptyState with NoAccessIllustration naming who can.", example: { id: "state-no-access", title: "Not your case", code: src("states", "BookingNoAccess"), render: <ExampleWidth id="state-no-access" width="form"><BookingNoAccess /></ExampleWidth> } },
    { state: "Already booked", what: "An Alert with the day, time, place and reference, and Change the time or Cancel the assessment.", example: { id: "state-booked", title: "Already booked", code: src("states", "BookingAlreadyBooked"), render: <ExampleWidth id="state-booked" width="form"><BookingAlreadyBooked /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "The form and the member Card side by side; the SlotPicker puts the calendar beside the times." },
    { width: "640 to 1023", what: "The member Card moves above the form; the SlotPicker stacks the times under the calendar." },
    { width: "Below 640", what: "One column; the footer holds Book alone, full width, with the result above it." },
  ],
  writing: [
    "The title is the verb and the thing: \"Book a medical board assessment\", \"Book your life certificate visit\".",
    "Errors name what is missing: \"Choose a date for the assessment\", then \"Choose a time for the assessment\".",
    "Days name the weekday: \"Thursday 10 December\"; times are 24-hour: \"09:30\".",
    "The Confirmation title is the result: \"Assessment booked\", never \"Success\".",
    "Kinyarwanda weekday and month names run longer: the time chips wrap; never shorten a day name.",
  ],
  a11y: [
    "The SlotPicker is one fieldset with its legend; the calendar and the chips are reachable by keyboard, and taken times are announced as unavailable.",
    "The error is linked to the SlotPicker and read when Book is pressed; the taken-time Alert is assertive.",
    "The result of Book on a phone is a status region beside the button.",
    "The Confirmation's title takes focus when it replaces the form.",
  ],
  prompts: [
    { prompt: "schedule a medical board appointment", build: "Appointment booking: PageHeader with the way back to the case, Select of places, SlotPicker, note, sticky footer, Confirmation." },
    { prompt: "let pensioners book a life certificate visit", build: "Appointment booking for the member on a phone, linked from the Single-task flow when a photo will not do." },
    { prompt: "book an inspector visit to an employer", build: "Appointment booking with min and max for the visit window (10 working days)." },
    { prompt: "reschedule an appointment", build: "From the record: an Alert with the booking and Change the time; the SlotPicker in a Modal (lg) with the date kept." },
    { prompt: "calendar for booking a branch visit", build: "Appointment booking: one SlotPicker, never a hand-built calendar or a list of time Buttons." },
  ],
};

export default function AppointmentBookingPage() {
  return <PatternDocPage pattern={pattern} />;
}
