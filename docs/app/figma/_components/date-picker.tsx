/**
 * DatePicker's own parts of its Figma documentation page: the anatomy stage, the matrix (every size in
 * every state of the box, then the calendar open), a live example per property value of DatePicker,
 * Calendar, MonthPicker, DateRangePicker and TimeSlotGroup, the redlines, the live Don't / Do examples
 * (keyed by the titles in specs/date-picker.md) and the RSSB screens. Everything is the real registry
 * component; the calendar that opens over the page is the registry's own Calendar, drawn inline on the
 * panel surface the spec gives it (bg-raised, border-default, radius-lg, shadow-float, padding 16).
 * Hover and focus are drawn with the tokens the spec names for them (figma.css, data-figma-force on the
 * field box), the focus ring as a real border. Dates come from specs/date-picker.md, the registry's own
 * examples and the docs page's examples, fixed so the pictures do not move with the day they are drawn.
 */
import type * as React from "react";
import { FrenchDate } from "@/app/components/date-picker/_examples/translated";
import { FrenchMonth } from "@/app/components/date-picker/_examples/month-french";
import { StatementWithPresets } from "@/app/components/date-picker/_examples/presets";
import { WeekdaysOnly } from "@/app/components/date-picker/_examples/unavailable";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { FieldTextProvider } from "@/registry/ui/field";
import { Calendar, DatePicker, DateRangePicker, MonthPicker, type DatePickerProps } from "@/registry/ui/date-picker";
import { PageHeader } from "@/registry/ui/page-header";
import {
  Block,
  COL,
  Callout,
  MatrixFrameShell,
  ROW,
  Redline,
  SIZE_TITLES,
  STATE_TITLES,
  SizeCards,
  SpacingFrameShell,
  Spec2,
  StateMatrix,
  languagesFeature,
  sizeTokenRows,
  type DocSpec,
  type Feature,
  type LiveExamples,
  type MatrixCell,
  type Part,
  type PartDocs,
  type PropExample,
  type Rule,
  type Screen,
  type SizeLike,
} from "../_lib/frames";
import { APPOINTMENT, EMPLOYER } from "../_lib/samples";
import { EmployerShell, MemberShell, SHELL_HEIGHTS } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";
import { Appointment, PensionStartError, Slots, WeekdayCalendar } from "./date-picker-client";

type ControlSize = "sm" | "md" | "lg";
/* States come from the spec, in its order (one order on the whole page). Open is drawn in a section of
   its own: the calendar needs room under the box. */
type State = "default" | "filled" | "hover" | "focus" | "open" | "error" | "disabled" | "readOnly";
const statesOf = (spec: Spec) => spec.states.map((s) => s.name as State);
const boxStatesOf = (spec: Spec) => statesOf(spec).filter((s) => s !== "open");
/* One name per state on the whole page: the spec's readOnly is "Read-only". */
export const STATE_NAMES: Record<string, string> = { readOnly: "Read-only" };
const stateTitle = (s: string) => STATE_NAMES[s] ?? STATE_TITLES[s] ?? s.charAt(0).toUpperCase() + s.slice(1);
const heightOf = (z: Record<string, unknown>) => (z.height as { value: string }).value;
const v = (t: string) => tokenValue(t) ?? "";
const px = (t: string) => parseInt(v(t), 10);

/* The five ways to ask for a date the file exports. */
const KINDS = ["One date", "Two dates under one question", "A month and year", "A calendar on its own", "The times of a day"];

/* The words and dates the matrix uses: the md's date of birth and its example, the docs' product error,
   retirement date (disabled, with its reason) and registration date (read-only). */
const DOB = new Date(1985, 2, 27);
const FIELD = { label: "Date of birth", hint: "For example, 27/03/1985", error: "Enter your date of birth" };
const DISABLED = { label: "Retirement date", hint: "Set by RSSB from your date of birth", value: new Date(2041, 2, 27) };
const READ_ONLY = { label: "Registration date", value: new Date(2019, 5, 3) };
/** The day these pictures are drawn on: the registry reads today from the clock (bold with a dot, the Today
 * Button), so the export fixes the browser's clock to this day and the pictures never move with the
 * day they are exported. The samples' "today" (RECEIVED.max, "Up to today") is this day. */
export const FIGMA_TODAY = "2026-11-27";
/* The open calendar: the registry's own example date (Thursday 26 November 2026) on the docs' filled
   example, with the last day that can be chosen the date of the registry's after-max message (27/11/2026). */
const RECEIVED = { label: "Date the contribution was received", value: new Date(2026, 10, 26), max: new Date(2026, 10, 27) };
/* The sick leave of the md's range example. */
const SICK_LEAVE = { legend: "Dates of sick leave", hint: "For example, 14/10/2026 to 23/10/2026", start: new Date(2026, 9, 14), end: new Date(2026, 9, 23) };

/** A DatePicker in a state: hover and focus are forced (figma.css), the rest are its own props. */
function StateDate({ size = "md", state, className = "w-full" }: { size?: ControlSize; state: State; className?: string }) {
  const own: Partial<DatePickerProps> =
    state === "disabled"
      ? { label: DISABLED.label, hint: DISABLED.hint, defaultValue: DISABLED.value, disabled: true }
      : state === "readOnly"
        ? { label: READ_ONLY.label, defaultValue: READ_ONLY.value, readOnly: true }
        : state === "error"
          ? { error: FIELD.error }
          : state === "default"
            ? { hint: FIELD.hint }
            : { hint: FIELD.hint, defaultValue: DOB };
  const field = <DatePicker size={size} label={FIELD.label} required tabIndex={-1} className={className} {...own} />;
  return state === "hover" || state === "focus" ? (
    <div data-figma-force={state} className={`flex ${className}`}>
      {field}
    </div>
  ) : (
    field
  );
}

/* The calendar panel as it opens over the page: the registry Calendar on the surface the spec gives the
   panel (bg-raised, border-default, radius-lg, shadow-float, padding 16). */
const PANEL = "w-fit rounded-lg border border-solid border-default bg-raised p-16 shadow-float";
function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div role="presentation" data-rssb="date-picker-panel" className={PANEL}>
      {children}
    </div>
  );
}
function ReceivedCalendar() {
  return <Calendar defaultMonth={RECEIVED.value} value={RECEIVED.value} max={RECEIVED.max} />;
}

/** The box with the calendar open 8px under it, lined up with its start. */
function OpenDate({ size = "md" }: { size?: ControlSize }) {
  return (
    <div className="flex w-full flex-col gap-8">
      <DatePicker size={size} label={RECEIVED.label} required defaultValue={RECEIVED.value} max={RECEIVED.max} tabIndex={-1} />
      <Panel>
        <ReceivedCalendar />
      </Panel>
    </div>
  );
}

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "A labelled date field: people type the date as DD/MM/YYYY or pick it from a calendar that opens from the button at the end of the box. A date of birth, the date of an incident, the first day of work.",
  "The same file asks for two dates under one question, a month and year, a calendar on its own, and the times of a day. Typing always works, the limits are checked when people leave the box, and three sizes match the buttons beside it.",
];

export const HERO_ALT = "An abstract date field with a calendar grid and one day chosen";

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: `${spec.sizes.map((s) => `${SIZE_TITLES[s.name]} ${heightOf(s)}`).join(", ")}: the button heights` },
    { icon: "task-square", value: String(spec.states.length), title: "states", detail: statesOf(spec).map(stateTitle).join(", ") },
    { icon: "calendar", value: String(KINDS.length), title: "ways to ask", detail: `${KINDS.join(", ")}` },
    languagesFeature("Months, weekdays, the format letters, button names and messages are translated."),
  ];
}

/* ---------- 02 anatomy ---------- */

const FIELD_W = "w-[calc(var(--rssb-space-64)_*_6)]";

export function OverviewStage() {
  return (
    <div className="flex flex-col gap-48">
      {/* Closed: the label, the box with the typed date (marked from below) and the calendar button. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col">
          <span className="flex h-icon-20 items-center">
            <Callout n={1} side="left" />
          </span>
          <span className="h-4" />
          <span className="flex h-40 items-center">
            <Callout n={2} side="left" />
          </span>
        </div>
        <div className={`flex flex-col gap-8 ${FIELD_W}`}>
          <DatePicker label={FIELD.label} required defaultValue={DOB} tabIndex={-1} />
          <div className="flex items-start">
            <span className="w-12" />
            <span className="flex flex-col items-center">
              <span aria-hidden="true" className="invisible h-0 overflow-hidden whitespace-nowrap text-content-regular">
                27/03/1985
              </span>
              <Callout n={3} side="bottom" />
            </span>
          </div>
        </div>
        <div className="flex flex-col">
          <span className="h-icon-20" />
          <span className="h-4" />
          <span className="flex h-40 items-center">
            <Callout n={4} side="right" />
          </span>
        </div>
      </div>
      {/* The hint under the box. */}
      <div className="flex items-end gap-16">
        <span className="flex h-icon-20 items-center">
          <Callout n={5} side="left" />
        </span>
        <div className={FIELD_W}>
          <DatePicker label={FIELD.label} hint={FIELD.hint} required tabIndex={-1} />
        </div>
      </div>
      {/* Open: the panel 8 under the box, at its start (box 64 tall with its label; the panel's edge and
          16 padding; the month header 40, 8, the weekday row 40, five weeks of 40, a sixth, 12, Today). */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col">
          <span className="h-64" />
          <span className="h-24" />
          <span className="h-40" />
          <span className="h-8" />
          <span className="flex h-40 items-center">
            <Callout n={8} side="left" />
          </span>
          <span className="h-[calc(var(--rssb-space-40)_*_4)]" />
          <span className="flex h-40 items-center">
            <Callout n={9} side="left" />
          </span>
          <span className="h-40" />
          <span className="h-12" />
          <span className="flex h-control-sm-height items-center">
            <Callout n={10} side="left" />
          </span>
        </div>
        <div className={`flex flex-col gap-8 ${FIELD_W}`}>
          <DatePicker label={RECEIVED.label} required defaultValue={RECEIVED.value} max={RECEIVED.max} tabIndex={-1} />
          <div className="flex items-start gap-16">
            <Panel>
              <ReceivedCalendar />
            </Panel>
            <div className="flex flex-col">
              <span className="h-24" />
              <span className="flex h-40 items-center">
                <Callout n={7} side="right" />
              </span>
              {/* Down to the Today button: the rest of the panel (8, weekdays 40, six weeks of 40, 12). */}
              <span className="h-[calc(var(--rssb-space-48)_*_6_+_var(--rssb-space-12))]" />
              <span className="flex h-control-sm-height items-center">
                <Callout n={6} side="right" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Label", description: "The question, a noun phrase in sentence case such as Date of birth, always visible. An optional field ends with (Optional); a required one has no mark." },
    { name: "Box", description: `White, a soft 1px grey edge, ${v("radius-md")} corners and a light shadow; 36px, 40px or 48px tall. The edge turns indigo on hover and focus.` },
    { name: "Date", description: "Typed as DD/MM/YYYY, the format shown in muted grey while the box is empty. A good date is rewritten in the format when people leave the box." },
    { name: "Calendar button", description: "A square at the end of the box, as tall as the box inside its edge, with the calendar icon. It opens the calendar; typing always works without it." },
    { name: "Hint", description: "One short sentence under the box: an example, or why some days cannot be chosen. The error takes its place while there is one." },
    { name: "Calendar panel", description: `${v("space-8")} under the box, at its start: a raised white panel with a grey edge, ${v("radius-lg")} corners, a soft shadow and ${v("space-16")} inside.` },
    { name: "Month and arrows", description: "The month and year in the middle, between quiet previous and next buttons." },
    { name: "Weekday initials", description: "In muted grey over the columns; weeks start on Monday, as in Rwanda." },
    { name: "Days", description: "40px squares. The chosen day is indigo with white text; today is bold with a dot under it; days that cannot be chosen are faded; other months' days are left empty." },
    { name: "Today button", description: "A small outline button at the foot of the calendar that picks today, off when today cannot be chosen." },
  ];
}

export const RULES: Rule[] = [
  { title: "Typing always works", text: "The box takes DD/MM/YYYY, and also D/M/YYYY, dots, dashes or 8 digits; the calendar is an extra. Never make the calendar the only way in." },
  { title: "Set the limits", text: "Dates in the past, such as a birth, an incident or employment, end today; appointments start today. Other days that cannot be chosen are marked unavailable, and the hint says why." },
  { title: "One question, one component", text: "Two dates that make one period are a date range, never two date pickers side by side." },
  { title: "Messages say what to do", text: "The field checks the format, a real date and the limits when people leave the box. A required date left empty is flagged when the form is sent, such as Enter your date of birth. Never Invalid date." },
  { title: "Dates of birth", text: "Give an example in the hint, such as For example, 27/03/1985, and open the calendar near the likely year." },
  { title: "Appointments", text: "A calendar on its own beside the chosen day's times, in a large dialog or on a page. Booked times stay in the list, unavailable." },
  { title: "Never restyle", text: "Only the width and placement may change. The sizes are small, medium and large." },
  { title: "A month is a month picker", text: "A contribution period or a declaration month is typed as MM/YYYY or picked from a year of months; never a date picker on the 1st." },
  { title: "Presets for repeated periods", text: "When people mostly ask for the same ranges, such as statements and reports, offer quick choices in the panel, six at most." },
  { title: "Times", text: "The free times of an appointment are time slots. A time someone remembers, such as when an accident happened, is a time field beside the date picker." },
  { title: "Translated words", text: "Months, weekdays, the format letters, the button names and the messages are all translated." },
];

/* ---------- 05 properties ---------- */

export const PROPERTIES_LEAD =
  "Each property of DatePicker, then of the calendar on its own, Calendar, the month and year, MonthPicker, two dates under one question, DateRangePicker, and the times of a day, TimeSlotGroup: the values it takes, its default and what it changes, with live examples.";

/* Left out, text is English, the calendar opens on today's month and the field sets its own value. */
export const PROPERTY_DEFAULTS: Record<string, string> = { text: "not set: English", defaultMonth: "not set: today's month" };

const COMMON_NOTES: Record<string, string> = {
  label: "The question above the box, a noun phrase in sentence case. Always visible.",
  hint: "One short sentence under the box: an example, or why some dates cannot be chosen.",
  error: "What to do, in place of the hint, such as for a required date left empty when the form is sent. The box turns red.",
  size: "Small, medium or large, the heights of the buttons beside it.",
  required: "No mark on the label when required; without it the label ends with (Optional).",
  hideNecessity: "Hides (Optional) on a filter in a toolbar.",
  disabled: "Greyed out, the calendar button off; cannot be focused and is not sent. Say why in the hint.",
  readOnly: "Shown with no fill and no calendar button: people can focus it and it is sent, but they cannot change it.",
  min: "The first date that can be chosen: earlier days are unavailable in the calendar, and a typed earlier date gets a message.",
  max: "The last date that can be chosen, such as today for a date of birth or an incident.",
  isDateUnavailable: "Other dates that cannot be chosen, such as weekends, public holidays or fully booked days. Say why in the hint.",
  weekStartsOn: "1: weeks start on Monday, as in Rwanda. 0: on Sunday.",
  defaultMonth: "The month the calendar opens on while the box is empty: the most likely one, such as about 30 years ago for a date of birth.",
  text: "Months, weekdays, the format letters, the button names and the messages in another language.",
};

/* What each property does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  ...COMMON_NOTES,
  value: "The chosen date, set by the screen; empty when not set.",
  defaultValue: "The date at first; the box shows it as DD/MM/YYYY.",
  onChange: "What happens when a good date is typed or picked; it receives nothing when the box is emptied or holds something that is not a date.",
  name: "The form field name the date is sent under, as YYYY-MM-DD.",
  id: "A name for the box the screen can point to. Made up when left out.",
  className: "Layout only, on the whole field: margin, placement and width. Never colour, height, padding, corners or font.",
};

export const PROPERTY_ORDER = ["label", "hint", "error", "size", "required", "hideNecessity", "disabled", "readOnly", "min", "max", "isDateUnavailable", "defaultMonth", "weekStartsOn", "value", "defaultValue", "onChange", "name", "text"];

const PROP_W = "w-[calc(var(--rssb-space-64)_*_4)]";
const field = (props: Partial<DatePickerProps>) => <DatePicker label={FIELD.label} required tabIndex={-1} className={PROP_W} {...props} />;

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    label: [{ caption: '"Date of birth"', node: field({}) }],
    hint: [
      { caption: "not set", node: field({}) },
      { caption: "an example", node: field({ hint: FIELD.hint }) },
    ],
    error: [
      { caption: "not set", node: field({ hint: FIELD.hint }) },
      { caption: "a date left empty", node: field({ error: FIELD.error }) },
    ],
    size: spec.sizes.map((z) => ({ caption: `"${z.name}"`, node: field({ size: z.name as ControlSize, defaultValue: DOB }) })),
    required: [
      { caption: "false: (Optional)", node: field({ label: "Payment date", required: false }) },
      { caption: "true: no mark", node: field({}) },
    ],
    hideNecessity: [
      { caption: "false", node: field({ label: "Payment date", required: false }) },
      { caption: "true: a filter", node: field({ label: "Payment date", required: false, hideNecessity: true }) },
    ],
    disabled: [{ caption: "true, with the reason", node: field({ label: DISABLED.label, hint: DISABLED.hint, defaultValue: DISABLED.value, disabled: true, required: false }) }],
    readOnly: [{ caption: "true: no calendar button", node: field({ label: READ_ONLY.label, defaultValue: READ_ONLY.value, readOnly: true, required: false }) }],
    max: [
      {
        caption: "27/11/2026: later days faded",
        node: (
          <Panel>
            <ReceivedCalendar />
          </Panel>
        ),
      },
    ],
    isDateUnavailable: [
      {
        caption: "weekends, with the reason in the hint",
        node: (
          <span className={`flex flex-col gap-8 ${PROP_W}`}>
            <WeekdaysOnly />
          </span>
        ),
      },
    ],
    weekStartsOn: [
      { caption: "1: Monday", node: <Calendar defaultMonth={RECEIVED.value} showToday={false} /> },
      { caption: "0: Sunday", node: <Calendar defaultMonth={RECEIVED.value} weekStartsOn={0} showToday={false} /> },
    ],
    defaultValue: [
      { caption: "not set: the format in grey", node: field({}) },
      { caption: "27 March 1985", node: field({ defaultValue: DOB }) },
    ],
    text: [
      {
        caption: "French",
        node: (
          <span className={`flex ${PROP_W}`}>
            <FrenchDate />
          </span>
        ),
      },
    ],
  };
}

/* The other four exports: notes in designer words and live examples. */
export const PART_DOCS: PartDocs = {
  Calendar: {
    lead: "The month grid on its own, inline on a card or a dialog: the appointment's date. The same grid opens in the date picker's panel.",
    defaults: { text: "not set: English", defaultMonth: "not set: the chosen date's month, else today's" },
    notes: {
      ...COMMON_NOTES,
      mode: "single: one date. range: a start, then an end; the days between sit on a light indigo band.",
      value: "The chosen date, set by the screen.",
      defaultValue: "The date chosen at first.",
      onChange: "What happens when a day is chosen.",
      range: "The chosen start and end, set by the screen.",
      defaultRange: "The start and end at first.",
      onRangeChange: "What happens after each choice: the start first, then both.",
      numberOfMonths: "1, or 2 side by side for a range on a wide screen.",
      showToday: "Shows the Today button at the foot.",
      label: "The calendar's name for screen readers when it stands on its own, such as Appointment date.",
      autoFocus: "Moves focus to the chosen day when it first shows, as the date picker's panel does.",
    },
    examples: {
      mode: [
        { caption: '"single"', node: <Calendar defaultMonth={RECEIVED.value} value={RECEIVED.value} showToday={false} /> },
        { caption: '"range": 14 to 23 October 2026', node: <Calendar mode="range" defaultMonth={SICK_LEAVE.start} defaultRange={{ start: SICK_LEAVE.start, end: SICK_LEAVE.end }} showToday={false} /> },
      ],
      numberOfMonths: [{ caption: "2: a range on a wide screen", node: <Calendar mode="range" numberOfMonths={2} defaultMonth={SICK_LEAVE.start} defaultRange={{ start: SICK_LEAVE.start, end: SICK_LEAVE.end }} showToday={false} /> }],
      isDateUnavailable: [{ caption: "weekends", node: <WeekdayCalendar label="Appointment date" month={RECEIVED.value} /> }],
      showToday: [
        { caption: "true", node: <Calendar defaultMonth={RECEIVED.value} value={RECEIVED.value} max={RECEIVED.max} /> },
        { caption: "false", node: <Calendar defaultMonth={RECEIVED.value} value={RECEIVED.value} max={RECEIVED.max} showToday={false} /> },
      ],
    },
  },
  MonthPicker: {
    lead: "A month and year, such as a contribution period: a box for MM/YYYY with a calendar button that opens a year of months, 3 by 4.",
    defaults: { text: "not set: English" },
    notes: {
      ...COMMON_NOTES,
      label: "The question above the box, such as Contribution period. Always visible.",
      hint: "One short sentence under the box, such as For example, 03/2026.",
      min: "The first month that can be chosen.",
      max: "The last month that can be chosen, such as this month for a period already worked.",
      value: "The chosen month, set by the screen.",
      defaultValue: "The month at first; the box shows it as MM/YYYY.",
      onChange: "What happens when a good month is typed or picked.",
      name: "The form field name the month is sent under, as YYYY-MM.",
    },
    examples: {
      hint: [{ caption: '"For example, 03/2026"', node: <MonthPicker label="Contribution period" hint="For example, 03/2026" required tabIndex={-1} className={PROP_W} /> }],
      min: [
        {
          caption: "January 2024 to November 2026, October 2026 chosen",
          node: <MonthPicker label="Month to declare" hint="Months before your registration in January 2024 cannot be declared" required min={new Date(2024, 0, 1)} max={new Date(2026, 10, 1)} defaultValue={new Date(2026, 9, 1)} tabIndex={-1} className={PROP_W} />,
        },
      ],
      text: [
        {
          caption: "French",
          node: (
            <span className={`flex ${PROP_W}`}>
              {/* The docs example sets the picker's words only; its "(Optional)" comes from the Field's words. */}
              <FieldTextProvider text={{ optional: "(Facultatif)" }}>
                <FrenchMonth />
              </FieldTextProvider>
            </span>
          ),
        },
      ],
    },
  },
  DateRangePicker: {
    lead: "Two dates under one question: a Start date and an End date box side by side, each with the calendar button. The calendar shows two months on a wide screen; the first day picked is the start, the second the end.",
    defaults: { text: "not set: English", presets: "not set: no quick choices" },
    notes: {
      ...COMMON_NOTES,
      legend: "The question for both dates, such as Dates of sick leave.",
      hint: "One short sentence under the question, such as For example, 14/10/2026 to 23/10/2026.",
      error: "What to do, shown under both boxes, such as Enter the last day of the sick leave.",
      required: "Both dates must be answered: no mark. Without it the question ends with (Optional).",
      disabled: "Both boxes and the calendar off.",
      min: "The first date either end can be.",
      max: "The last date either end can be.",
      value: "The chosen start and end, set by the screen.",
      defaultValue: "The start and end at first.",
      onChange: "What happens when either date changes.",
      names: "The form field names the two dates are sent under, as YYYY-MM-DD.",
      presets: "Quick choices in the panel, such as This month or Last 3 months, six at most.",
    },
    examples: {
      legend: [{ caption: '"Dates of sick leave"', node: <DateRangePicker legend={SICK_LEAVE.legend} hint={SICK_LEAVE.hint} required className="w-[calc(var(--rssb-space-64)_*_7)]" /> }],
      error: [{ caption: "the end left empty", node: <DateRangePicker legend={SICK_LEAVE.legend} required defaultValue={{ start: SICK_LEAVE.start, end: null }} error="Enter the last day of the sick leave" className="w-[calc(var(--rssb-space-64)_*_7)]" /> }],
      defaultValue: [{ caption: "1 January to 30 June 2026", node: <DateRangePicker legend="Statement period" hint="Up to today" required defaultValue={{ start: new Date(2026, 0, 1), end: new Date(2026, 5, 30) }} className="w-[calc(var(--rssb-space-64)_*_7)]" /> }],
    },
  },
  TimeSlotGroup: {
    lead: "The times of the chosen day as chips, 3 a row and 40px tall; one can be chosen, and booked times are faded, crossed out and skipped.",
    notes: {
      legend: "The question, such as the time on the chosen day.",
      hint: "One short sentence under the question, such as how long each appointment lasts.",
      error: "What to do, such as Choose a time for the appointment. The chips' edges turn red.",
      slots: "The times, in order; a booked one is unavailable.",
      value: "The chosen time, set by the screen.",
      defaultValue: "The time chosen at first.",
      onChange: "What happens when a time is chosen.",
      name: "The form field name the time is sent under.",
      required: "No mark on the question when required; without it the question ends with (Optional).",
      disabled: "Every chip off.",
    },
    examples: {
      slots: [{ caption: "booked times faded and crossed out", node: <Slots legend={`Time on 01/12/2026`} /> }],
      defaultValue: [{ caption: `"${APPOINTMENT.time}"`, node: <Slots legend={`Time on 01/12/2026`} value={APPOINTMENT.time} /> }],
      error: [{ caption: "nothing chosen", node: <Slots legend={`Time on 01/12/2026`} error="Choose a time for the appointment" /> }],
    },
  },
};

/* ---------- 03 and 04 matrix ---------- */

/* What each size is for, in a designer's words. */
const SIZE_USE: Record<ControlSize, string> = {
  sm: "For dense desktop toolbars and filters used with a pointer, beside small buttons. Never on touch screens: its 14px text makes iPhones zoom in.",
  md: "The default: forms, pages and dialogs, beside medium buttons.",
  lg: "Forms on a phone and touch-first screens, beside large buttons.",
};

export const FRAME_TITLES = { matrix: "Sizes and states", "matrix-dark": "Sizes and states on the dark theme" };
export const FRAME_TAGS = { matrix: "States", "matrix-dark": "States" };

/* Every row is as tall as a field with its label and its hint or error (the lg one: 20 + 4 + 48 + 4 + 20). */
const CELL = "flex h-[calc(var(--rssb-space-48)_*_2_+_var(--rssb-space-16))] items-center";
/* The open row: the box, 8px, then the calendar panel (the lg one: 20 + 4 + 48 + 8 + 410 = 490). */
const OPEN_CELL = "flex h-[calc(var(--rssb-space-64)_*_7_+_var(--rssb-space-48))] items-start";

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const cell: MatrixCell = ({ row, group }) => <StateDate size={group as ControlSize} state={row as State} />;
  const open: MatrixCell = ({ group }) => <OpenDate size={group as ControlSize} />;
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      lead="Every size in every state of the box, with the words of a date of birth; then the calendar open under the box at each size. Hover and focus are drawn as they look; a read-only field has no calendar button."
    >
      <StateMatrix
        section={{ key: "states" }}
        rows={boxStatesOf(spec).map((st) => ({ key: st, title: stateTitle(st) }))}
        groups={spec.sizes.map((s) => ({ key: s.name, title: SIZE_TITLES[s.name], meta: heightOf(s), columns: [{ key: "x" }] }))}
        cell={cell}
        cellClass={CELL}
        fill
      />
      <StateMatrix
        section={{ key: "open", title: "Open", intent: `The calendar opens ${v("space-8")} under the box, lined up with its start, and is the same at every size. The chosen day is indigo, today is bold with a dot, and days after the last that can be chosen are faded.` }}
        rows={[{ key: "open", title: stateTitle("open") }]}
        groups={spec.sizes.map((s) => ({ key: s.name, title: SIZE_TITLES[s.name], meta: heightOf(s), columns: [{ key: "x" }] }))}
        cell={open}
        cellClass={OPEN_CELL}
        fill
      />
    </MatrixFrameShell>
  );
}

/* ---------- 06 spacing and tokens ---------- */

const ICON: Record<ControlSize, string> = { sm: "16px", md: "20px", lg: "20px" };
const H: Record<ControlSize, string> = { sm: "h-control-sm-height", md: "h-control-md-height", lg: "h-control-lg-height" };
const BUTTON: Record<ControlSize, string> = {
  sm: "w-[calc(var(--rssb-control-sm-height)_-_2*var(--rssb-border-width))]",
  md: "w-[calc(var(--rssb-control-md-height)_-_2*var(--rssb-border-width))]",
  lg: "w-[calc(var(--rssb-control-lg-height)_-_2*var(--rssb-border-width))]",
};
const TYPE: Record<ControlSize, { label: string; text: string; style: string }> = {
  sm: { label: "14px/20px", text: "14px/20px regular", style: "caption-regular" },
  md: { label: "16px/24px", text: "16px/24px regular", style: "content-regular" },
  lg: { label: "16px/24px", text: "16px/24px regular", style: "content-regular" },
};

function DateRedline({ size }: { size: SizeLike }) {
  const s = size.name as ControlSize;
  const square = parseInt(heightOf(size), 10) - 2 * px("border-width");
  return (
    <Redline
      height={heightOf(size)}
      heightClass={H[s]}
      bracketClassName="mt-24"
      rail="bottom"
      segments={[{ label: "12px", className: "w-12" }, { label: TYPE[s].label, className: "flex-1" }, { label: `${square}px`, className: BUTTON[s] }, { label: "1px", className: "w-[var(--rssb-border-width)]" }]}
    >
      <DatePicker size={s} label={FIELD.label} required defaultValue={DOB} tabIndex={-1} className="w-[calc(var(--rssb-space-64)_*_4)]" />
    </Redline>
  );
}

function sizeRows(z: SizeLike): [string, string, string][] {
  const s = z.name as ControlSize;
  const h = parseInt(heightOf(z), 10);
  return [
    ...sizeTokenRows(z),
    ["Padding start", v("space-12"), "space-12"],
    ["Date", TYPE[s].text, TYPE[s].style],
    ["Calendar button, square", `${h - 2 * px("border-width")}px`, `control-${s}-height − 2 × border-width`],
    ["Calendar icon", ICON[s], `icon-${parseInt(ICON[s], 10)}`],
    ["Radius", v("radius-md"), "radius-md"],
    ["Label to box", v("space-4"), "space-4"],
    ["Box to hint", v("space-4"), "space-4"],
  ];
}

const PANEL_ROWS: [string, string, string][] = [
  ["Below the box", v("space-8"), "space-8"],
  ["Padding inside", v("space-16"), "space-16"],
  ["Radius", v("radius-lg"), "radius-lg"],
  ["Month header", `${v("control-md-height")} tall`, "control-md-height"],
  ["Header to weekdays", v("space-8"), "space-8"],
  ["Day", `${v("control-md-height")} square, 0px apart`, "control-md-height"],
  ["Day radius", v("radius-md"), "radius-md"],
  ["Today's dot", `${v("space-4")} wide, ${v("space-4")} above the day's foot`, "space-4"],
  ["Days to the Today button", v("space-12"), "space-12"],
  ["Two months apart", v("space-24"), "space-24"],
  ["Month name", "14px/20px bold", "caption-bold"],
  ["Days", "14px/20px medium; today bold", "caption-medium"],
  ["Weekday initials", "14px/20px regular", "caption-regular"],
];

const SLOT_ROWS: [string, string, string][] = [
  ["Time slot", `${v("control-md-height")} tall`, "control-md-height"],
  ["Between slots", v("space-8"), "space-8"],
  ["Slot radius", v("radius-md"), "radius-md"],
  ["Slot text", "14px/20px medium", "caption-medium"],
];

/* The colours of the parts with no state card of their own (date-picker.tsx), as name, part, token. */
const PART_COLOURS: [string, string, string][] = [
  ["Day under the pointer", "fill", "bg-muted"],
  ["Days between a range's ends", "band", "bg-primary-subtle"],
  ["Time slot", "edge", "border-soft"],
  ["Chosen time slot", "fill", "bg-primary"],
  ["Chosen time slot", "text", "text-on-primary"],
  ["Booked time slot", "fill", "bg-subtle"],
  ["Range preset", "text", "text-secondary"],
  ["Chosen range preset", "fill", "bg-primary-subtle"],
];

/** Every token the size cards and the blocks below them show (a sum names each of its tokens). */
export function spacingTokens(spec: Spec): string[] {
  const all = [...spec.sizes.flatMap((z) => sizeRows(z as unknown as SizeLike).map((r) => r[2])), ...PANEL_ROWS.map((r) => r[2]), ...SLOT_ROWS.map((r) => r[2]), ...PART_COLOURS.map((r) => r[2])];
  return [...new Set(all.flatMap((t) => t.match(/[a-z][a-z0-9-]*[a-z0-9]/g) ?? []).filter((t) => tokenValue(t) !== undefined))];
}

/* Tokens DatePicker uses that the colour cards and measurements leave out: the edge, the focus ring, the colour change and the type. */
export const EXTRA_TOKENS = ["border-width", "focus-ring-width", "focus-ring-offset", "duration-fast", "ease-standard", "font-sans"];

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size, of the calendar and of the time slots, and the token behind every part and state. Change a token, never a single field."
      tokenTable={tokenTable}
      tokensLead={`What changes in each state, and the colour tokens it uses. The focus ring is ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead="Height, padding, the calendar button and text per size. The button's square fills the end of the box inside its edge; padding is measured from the outer edge, border included.">
        <SizeCards sizes={spec.sizes} stage={(z) => <DateRedline size={z} />} rows={sizeRows} use={(z) => SIZE_USE[z.name as ControlSize]} />
      </Block>
      <Block title="The calendar" lead="The same at every size of the box, open under it or on its own.">
        <div className={ROW}>
          <div className={`${COL} flex items-start justify-center rounded-xl bg-subtle p-32`}>
            <Panel>
              <ReceivedCalendar />
            </Panel>
          </div>
          <div className={COL}>
            <Spec2 rows={PANEL_ROWS} />
          </div>
        </div>
      </Block>
      <Block title="Time slots" lead="Three a row, the width of the group shared between them.">
        <div className={ROW}>
          <div className={`${COL} flex items-start justify-center rounded-xl bg-subtle p-32`}>
            <span className="flex w-[calc(var(--rssb-space-64)_*_5)]">
              <Slots legend="Time on 01/12/2026" value={APPOINTMENT.time} />
            </span>
          </div>
          <div className={COL}>
            <Spec2 rows={SLOT_ROWS} />
          </div>
        </div>
      </Block>
      <Block title="Colours of the calendar's parts" lead="The parts with no state card of their own: a day under the pointer, a range's band, the time slots and the range presets.">
        <div className={ROW}>
          <div className={COL}>
            <Spec2 rows={PART_COLOURS.slice(0, 4).map(([k, part, t]) => [k, part, t])} />
          </div>
          <div className={COL}>
            <Spec2 rows={PART_COLOURS.slice(4).map(([k, part, t]) => [k, part, t])} />
          </div>
        </div>
      </Block>
    </SpacingFrameShell>
  );
}

/* The token cards, in the spec's order. The cards add what the spec's descriptions leave out (field.tsx,
   date-picker.tsx): the label at rest, the ring on focus and in error, the calendar's own colours, the
   message and the disabled edge and text. */
export const STATE_EXTRA_TOKENS: Record<string, string[]> = {
  default: ["text-secondary"],
  filled: ["text-primary"],
  focus: ["border-focus"],
  open: ["text-on-primary", "text-primary", "text-muted", "text-neutral-disabled"],
  error: ["text-error", "border-focus"],
  disabled: ["border-soft-disabled", "text-neutral-disabled"],
  readOnly: ["text-primary"],
};
/* The part each token colours on a date picker; "open:" names the calendar's own parts. */
export const STATE_TOKEN_PARTS: Record<string, string> = {
  "text-muted": "format, hint and (Optional)",
  "icon-strong": "calendar icon",
  "text-secondary": "label",
  "text-primary": "date",
  "bg-muted": "calendar button's hover square",
  "open:bg-raised": "panel fill",
  "open:border-default": "panel edge",
  "open:shadow-float": "panel shadow",
  "open:bg-primary": "chosen day and today's dot",
  "open:text-on-primary": "chosen day's number",
  "open:text-primary": "days and month name",
  "open:text-muted": "weekday initials",
  "open:text-neutral-disabled": "days that cannot be chosen",
  "text-error": "message and its icon",
  "text-neutral-disabled": "date and calendar icon",
};
export const STATE_NOTES: Record<string, string> = {
  default: "Empty: white fill, a soft grey edge with a light shadow, the format DD/MM/YYYY in muted grey and the calendar button at the end.",
  filled: "A good date, typed or picked, as DD/MM/YYYY in the main text colour; the calendar button's hidden name says the date in full.",
  hover: "The edge turns indigo. Over the calendar button, a light grey square shows inside it.",
  focus: "The edge turns indigo and the focus ring appears around the box, from the keyboard or a click. With an error the edge stays red. Keyboard focus on the calendar button rings only its square.",
  open: "The panel opens 8px under the box, at its start: raised and white with a grey edge, a soft shadow and 16px inside. The chosen day is indigo with white text; today is bold with an indigo dot; days that cannot be chosen are faded.",
  error: "A red edge at rest, on hover and on focus, and the message with the error icon in place of the hint. What was typed is kept, and the message clears as soon as it is right.",
  disabled: "A light grey fill, a pale edge, no shadow, the date faded and the calendar button off. The label keeps its colour.",
  readOnly: "No fill, a grey edge, the date in the main text colour and no calendar button. It still takes focus and is sent.",
};

export function stateSample(state: string) {
  return state === "open" ? <OpenDate /> : <StateDate state={state as State} />;
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/date-picker.md) ---------- */

/* Designer-facing text where the md's is written for developers or is code only (keyed by the md's titles). */
const TEXT: Record<string, string> = {
  "Date of birth": "An example in the hint, the last day today, and the calendar opening near the likely year.",
  "Incident date within the last year": "The first and last day that can be chosen, said in the hint.",
  "Weekdays only": "Weekends cannot be chosen, and the hint says why.",
  "Dates of sick leave": "Two dates under one question, with an example of both in the hint.",
  "Appointment date and time": "A calendar on its own beside the chosen day's times; booked times stay in the list, faded.",
  "Required, checked on submit": "As it looks after the form was sent with no date: the error says what to enter. Only the 1st of a month can be chosen.",
  French: "The label, hint, format letters, months and button names in French.",
  "Contribution month": "A month and year, typed as MM/YYYY or picked from a year of months.",
  "Statement period with presets": "Quick choices for the periods people ask for most, beside the calendar in the panel.",
  "A native date input": "The browser's own date field: no RSSB label, hint or error, and the day and month in the American order in some browsers.",
  "Restyled box": "A pale indigo fill typed onto the box as a colour code.",
  "A format prop": "A format setting the date picker does not have, used to ask for the American order.",
  "A month as a day": "A view setting the date picker does not have, used to ask for a month.",
  "Two date pickers for one period (review only)": "A From and a To date picker side by side for the dates of one sick leave: two questions where there is one.",
};
const FIX_TEXT: Record<string, string> = {
  "A native date input": "The date picker: DD/MM/YYYY in every browser, with its label, hint and error.",
  "Restyled box": "Leave the colours to the component; class names are for layout only.",
  "A format prop": "The format is always DD/MM/YYYY; translations only change its letters.",
  "A month as a day": "A month picker for a month and year.",
  "Two date pickers for one period (review only)": "One date range with a question over both, so the pair is one answer and the end is checked against the start.",
};

export function liveExamples(): LiveExamples {
  const payment = <DatePicker label="Payment date" tabIndex={-1} className="w-full" />;
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: {
      /* The one mistake the real components can show; the others are a raw element, a colour code or settings that do not exist: code only. */
      "Two date pickers for one period (review only)": (
        <div className="flex w-full gap-16">
          <DatePicker label="From" required tabIndex={-1} className="min-w-0 flex-1" />
          <DatePicker label="To" required tabIndex={-1} className="min-w-0 flex-1" />
        </div>
      ),
    },
    fix: {
      "A native date input": <DatePicker label="Date of birth" tabIndex={-1} className="w-full" />,
      "Restyled box": payment,
      "A format prop": payment,
      "A month as a day": <MonthPicker label="Contribution period" tabIndex={-1} className="w-full" />,
      "Two date pickers for one period (review only)": <DateRangePicker legend={SICK_LEAVE.legend} required className="w-full" />,
    },
    good: {
      "Date of birth": <DatePicker label="Date of birth" hint="For example, 27/03/1985" required max={RECEIVED.max} defaultMonth={new Date(1990, 0, 1)} name="dateOfBirth" tabIndex={-1} className="w-full" />,
      "Incident date within the last year": <DatePicker label="Date of the incident" hint="Within the last 12 months" required min={new Date(2025, 10, 27)} max={RECEIVED.max} tabIndex={-1} className="w-full" />,
      "Weekdays only": (
        <span className="flex w-full flex-col">
          <WeekdaysOnly />
        </span>
      ),
      "Dates of sick leave": <DateRangePicker legend={SICK_LEAVE.legend} hint={SICK_LEAVE.hint} required max={RECEIVED.max} names={{ start: "from", end: "to" }} className="w-full" />,
      "Appointment date and time": <Appointment date={new Date(2026, 11, 1)} time={null} legend="Time on 01/12/2026" />,
      "Required, checked on submit": <PensionStartError />,
      French: (
        <span className="flex w-full">
          <FrenchDate />
        </span>
      ),
      "Contribution month": <MonthPicker label="Contribution period" hint="For example, 03/2026" required max={RECEIVED.max} name="period" tabIndex={-1} className="w-full" />,
      "Statement period with presets": (
        <span className="flex w-full">
          <StatementWithPresets />
        </span>
      ),
    },
    wide: ["Appointment date and time"],
  };
}

/* ---------- 08 RSSB screens ---------- */

/** A screen's one primary action, the form's submit (its own component, so each screen has one primary). */
function Submit({ children, leadingIcon }: { children: React.ReactNode; leadingIcon?: React.ComponentProps<typeof Button>["leadingIcon"] }) {
  return (
    <div className="flex">
      <Button type="submit" leadingIcon={leadingIcon} tabIndex={-1}>
        {children}
      </Button>
    </div>
  );
}


export function screens(): Screen[] {
  return [
    {
      title: "Member: book an appointment",
      note: `A calendar on its own beside the chosen day's times: weekends cannot be chosen, booked times are faded and crossed out, and ${APPOINTMENT.time} is chosen.`,
      node: (
        <MemberShell id="figma-date-appointment" current="claims" heightClass={SHELL_HEIGHTS[11]}>
          <PageHeader titleAs="h2" title="Book an appointment" description={`${APPOINTMENT.title}, ${APPOINTMENT.length}.`} />
          <Card>
            <div className="flex flex-col gap-24">
              <Appointment date={new Date(2026, 11, 1)} time={APPOINTMENT.time} legend="Time on 01/12/2026" />
              <Submit>Book appointment</Submit>
            </div>
          </Card>
        </MemberShell>
      ),
    },
    {
      title: "Employer: declare a month",
      note: "A month picker for the month declared, its limits said in the hint, and a date picker for a new employee's first day of work.",
      node: (
        <EmployerShell id="figma-date-declare" current="declarations">
          <PageHeader titleAs="h2" title="New declaration" description={`${EMPLOYER.name}`} />
          <Card>
            <div className="flex flex-col gap-24">
              <MonthPicker label="Month to declare" hint="Months before your registration in January 2024 cannot be declared" required min={new Date(2024, 0, 1)} max={new Date(2026, 10, 1)} defaultValue={new Date(2026, 9, 1)} name="declarationMonth" tabIndex={-1} />
              <DatePicker label="Employee's first day of work" hint="Contributions are due from this date" required max={RECEIVED.max} tabIndex={-1} />
            </div>
          </Card>
        </EmployerShell>
      ),
    },
    {
      title: "Member: statement period",
      note: "Two dates under one question, side by side, each with its own calendar button.",
      node: (
        <MemberShell id="figma-date-statement" current="payments">
          <PageHeader titleAs="h2" title="Contribution statement" description="Choose the period to download." />
          <Card>
            <div className="flex flex-col gap-24">
              <DateRangePicker legend="Statement period" hint="Up to today" required max={RECEIVED.max} defaultValue={{ start: new Date(2026, 0, 1), end: new Date(2026, 5, 30) }} />
              <Submit leadingIcon="document-download">Download statement</Submit>
            </div>
          </Card>
        </MemberShell>
      ),
    },
  ];
}

/* ---------- the Figma kit (KITS["date-picker"]): every size in every state, on both themes ----------
   One variant per Size x State, each a field 320 wide (5 x space-64) with the matrix's words for a date of birth:
   Default and Error empty (the format in grey; the error takes the hint's place), the rest filled with 27/03/1985.
   Hover and focus are forced. Open draws the calendar panel 8 under the box with March 1985 and the 27th chosen;
   its Today Button sits in a holder named so the component script puts an instance of Button (Outline, Small) in
   its place (the holder's padding goes with it). The month arrows stay the panel's own layers: Button / Icon only
   has no icon to change. */
export const KIT_WORDS = {
  label: "Date of birth",
  placeholder: "DD/MM/YYYY",
  value: "27/03/1985",
  hint: "For example, 27/03/1985",
  error: "Enter your date of birth",
  month: "March 1985",
  today: "Today",
};
const KIT_W = "w-[calc(var(--rssb-space-64)_*_5)]";

function KitPanel() {
  return (
    <div aria-label="Calendar panel" className={PANEL}>
      <div className="flex flex-col gap-12">
        <Calendar defaultMonth={DOB} value={DOB} showToday={false} />
        <div className="flex items-center justify-start">
          <span aria-label="Nest=Button, Hierarchy=Outline, Size=Small, State=Default, Name=Today button" className="flex p-4">
            <Button variant="outline" size="sm" tabIndex={-1}>
              {KIT_WORDS.today}
            </Button>
          </span>
        </div>
      </div>
    </div>
  );
}

function KitDate({ size, state }: { size: ControlSize; state: State }) {
  const w = KIT_WORDS;
  const own: Partial<DatePickerProps> =
    state === "default"
      ? { hint: w.hint }
      : state === "error"
        ? { error: w.error }
        : state === "open"
          ? { defaultValue: DOB }
          : { hint: w.hint, defaultValue: DOB, disabled: state === "disabled", readOnly: state === "readOnly" };
  const field = <DatePicker size={size} label={w.label} required tabIndex={-1} className="w-full" {...own} />;
  return (
    <div aria-label={`Size=${SIZE_TITLES[size]}, State=${stateTitle(state)}`} className={`flex flex-col gap-8 ${KIT_W}`}>
      {state === "hover" || state === "focus" ? (
        <div data-figma-force={state} className="flex w-full">
          {field}
        </div>
      ) : (
        field
      )}
      {state === "open" ? <KitPanel /> : null}
    </div>
  );
}

export function Kit({ spec }: { spec: Spec }) {
  const sizes = spec.sizes.map((z) => z.name as ControlSize);
  return (
    <>
      {(["light", "dark"] as const).map((theme) => (
        <section
          key={theme}
          data-frame={`date-picker-${theme}`}
          data-theme={theme === "dark" ? "dark" : undefined}
          aria-label={theme === "dark" ? "Date picker / dark theme" : "Date picker"}
          className="inline-flex flex-col gap-32 bg-surface p-32"
        >
          {sizes.map((size) => (
            <div key={size} className="flex items-start gap-24">
              {statesOf(spec).map((state) => (
                <KitDate key={state} size={size} state={state} />
              ))}
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
