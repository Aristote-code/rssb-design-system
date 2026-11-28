import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { DateOfBirth } from "./_examples/hero";
import { BasicDate } from "./_examples/basic";
import { ContributionPeriod } from "./_examples/range";
import { DateError } from "./_examples/product-error";
import { DateSizes } from "./_examples/sizes";
import { DateWithHint } from "./_examples/hint";
import { DisabledDate } from "./_examples/disabled";
import { EmployeeStartDate } from "./_examples/employer";
import { FilledDate } from "./_examples/filled";
import { FrenchDate } from "./_examples/translated";
import { IncidentDate } from "./_examples/min-max";
import { InlineCalendar } from "./_examples/calendar";
import { ReadOnlyDate } from "./_examples/read-only";
import { RequiredOnSubmit } from "./_examples/submit";
import { ScheduleAppointment } from "./_examples/schedule";
import { SickLeaveError } from "./_examples/range-error";
import { StatementPeriod } from "./_examples/statement";
import { TimeSlots } from "./_examples/time-slots";
import { TypedValidation } from "./_examples/validation";
import { WeekdaysOnly } from "./_examples/unavailable";
import { ContributionMonth } from "./_examples/month";
import { DeclarationMonth } from "./_examples/month-declaration";
import { FrenchMonth } from "./_examples/month-french";
import { StatementWithPresets } from "./_examples/presets";
import { QuarterPresets } from "./_examples/presets-custom";

export const metadata: Metadata = { title: "Date picker" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "date-picker", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const PARTS: { name: string; kind: string; what: string }[] = [
  { name: "DateRangePicker", kind: "component", what: "Two dates under one question: legend, hint, error, value / defaultValue / onChange ({ start, end }), min, max, isDateUnavailable, required, disabled, size, names, presets ({ label, range }), text." },
  { name: "MonthPicker", kind: "component", what: "A month and year (a contribution period): label, hint, error, value / defaultValue / onChange (the 1st of the month), min, max, required, disabled, readOnly, size, name (submits YYYY-MM), text." },
  { name: "dateRangePresets", kind: "function", what: "dateRangePresets(today, text) gives This month, Last month, Last 3 months, Last 6 months, This year and Last year, for DateRangePicker presets." },
  { name: "Calendar", kind: "component", what: "The month grid on its own: mode (single, range), value / onChange or range / onRangeChange, min, max, isDateUnavailable, numberOfMonths (1, 2), defaultMonth, weekStartsOn (1), showToday (true), label, text." },
  { name: "TimeSlotGroup", kind: "component", what: "The times of a chosen day as radio chips: legend, hint, error, slots ({ value, label, unavailable }), value / defaultValue / onChange, name, required, disabled." },
  { name: "formatMonth, parseMonth", kind: "function", what: 'formatMonth(date) gives "03/2026"; parseMonth(text) reads MM/YYYY (also M/YYYY, dots, dashes, a space or 6 digits) and gives the 1st of the month or null.' },
  { name: "formatDate, parseDate", kind: "function", what: 'formatDate(date) gives "26/11/2026"; parseDate(text) reads DD/MM/YYYY (also D/M/YYYY, dots, dashes or 8 digits) and gives a Date or null.' },
  { name: "DatePickerText", kind: "type", what: "Every word: months, weekdays, weekdaysShort, placeholder, chooseDate, changeDate, previousMonth, nextMonth, today, startDate, endDate, unavailable and the error messages. defaultDatePickerText is the English." },
];

const KEYS: { key: string; what: string }[] = [
  { key: "Enter, Space", what: "On the calendar button: opens the calendar and focuses the selected day (else today). On a day: chooses it and closes the calendar." },
  { key: "Arrow keys", what: "Left and Right move a day; Up and Down a week. Moving past the month shows the next or previous month." },
  { key: "Home, End", what: "The first or last day of the week." },
  { key: "Page Up, Page Down", what: "The same day of the previous or next month; with Shift, of the previous or next year." },
  { key: "Tab", what: "Moves between the previous and next month buttons, the day and Today, and stays inside the calendar." },
  { key: "Escape", what: "Closes the calendar and returns focus to the calendar button." },
];

function Parts() {
  return (
    <>
      <DocTable
        caption="Other exports of date-picker.tsx"
        columns={[
          { label: "Export", width: "24%" },
          { label: "Kind", width: "14%" },
          { label: "What it is", width: "62%" },
        ]}
        rows={PARTS.map((p) => ({
          key: p.name,
          cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
        }))}
      />
      <DocTable
        caption="Keyboard in the calendar"
        columns={[
          { label: "Key", width: "24%" },
          { label: "What happens", width: "76%" },
        ]}
        rows={KEYS.map((k) => ({
          key: k.key,
          cells: [<Chip key="k">{k.key}</Chip>, <CellText key="w">{k.what}</CellText>],
        }))}
      />
    </>
  );
}

const usageCode = `import { DatePicker } from "@/components/ui/date-picker";

export function IncidentDate() {
  return <DatePicker label="Date of the incident" required max={new Date()} name="incidentDate" />;
}`;

export default function DatePickerPage() {
  const examples: ComponentExample[] = [
    {
      id: "basic",
      title: "Basic",
      notes: ["An empty box shows the format, DD/MM/YYYY. People type the date or open the calendar from the button at the end of the box."],
      code: source("basic"),
      render: (
        <ExampleWidth id="basic" width="field">
          <BasicDate />
        </ExampleWidth>
      ),
    },
    {
      id: "filled",
      title: "With a date",
      notes: ["The box shows the date as DD/MM/YYYY. The calendar opens on that month with the day selected."],
      a11y: "The calendar button's name says the date: \"Change date, Thursday 12 November 2026\".",
      code: source("filled"),
      render: (
        <ExampleWidth id="filled" width="field">
          <FilledDate />
        </ExampleWidth>
      ),
    },
    {
      id: "sizes",
      title: "Sizes",
      notes: ["sm 36, md 40 (default) and lg 48, the Button heights. lg for mobile forms; sm only in dense desktop toolbars."],
      code: source("sizes"),
      render: (
        <ExampleWidth id="sizes" width="field">
          <DateSizes />
        </ExampleWidth>
      ),
    },
    {
      id: "hint",
      title: "With a hint",
      notes: ["The hint says where to find the date. The error takes its place while there is one."],
      code: source("hint"),
      render: (
        <ExampleWidth id="hint" width="field">
          <DateWithHint />
        </ExampleWidth>
      ),
    },
    {
      id: "validation",
      title: "Typed date checked on blur",
      notes: ["A filled box is checked when focus leaves it: the format, a real date, then min, max and unavailable dates. Once in error it is checked on every change and clears as soon as the date is right."],
      a11y: "The message is also the input's custom validity, so the form's checkValidity() sees it.",
      code: source("validation"),
      render: (
        <ExampleWidth id="validation" width="field">
          <TypedValidation />
        </ExampleWidth>
      ),
    },
    {
      id: "error",
      title: "Error",
      notes: ["The product's own error, such as a required date left empty on submit, replaces the field's messages."],
      code: source("product-error"),
      render: (
        <ExampleWidth id="error" width="field">
          <DateError />
        </ExampleWidth>
      ),
    },
    {
      id: "min-max",
      title: "Earliest and latest date",
      notes: ["min and max: days outside the range show in the calendar but cannot be chosen, and a typed date outside it gets \"Enter a date on or after …\"."],
      a11y: "Unavailable days stay reachable with the arrow keys and are read as \"not available\".",
      code: source("min-max"),
      render: (
        <ExampleWidth id="min-max" width="field">
          <IncidentDate />
        </ExampleWidth>
      ),
    },
    {
      id: "unavailable",
      title: "Unavailable days",
      notes: ["isDateUnavailable marks other days that cannot be chosen: weekends, public holidays, fully booked days."],
      code: source("unavailable"),
      render: (
        <ExampleWidth id="unavailable" width="field">
          <WeekdaysOnly />
        </ExampleWidth>
      ),
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: ["Faded, not focusable, not submitted. Say why nearby."],
      code: source("disabled"),
      render: (
        <ExampleWidth id="disabled" width="field">
          <DisabledDate />
        </ExampleWidth>
      ),
    },
    {
      id: "read-only",
      title: "Read-only",
      notes: ["Shown but not editable: no fill and no calendar button."],
      code: source("read-only"),
      render: (
        <ExampleWidth id="read-only" width="field">
          <ReadOnlyDate />
        </ExampleWidth>
      ),
    },
    {
      id: "range",
      title: "Date range",
      notes: ["DateRangePicker: Start date and End date under one question. The calendar shows two months on a wide screen and one below 640; the first day picked is the start, the second the end."],
      a11y: "Both boxes are in a fieldset named by the legend; one message shows under both.",
      code: source("range"),
      render: (
        <ExampleWidth id="range" width="wide">
          <ContributionPeriod />
        </ExampleWidth>
      ),
    },
    {
      id: "range-error",
      title: "Date range with an error",
      notes: ["An error for the pair shows under both boxes, and both draw the error edge."],
      code: source("range-error"),
      render: (
        <ExampleWidth id="range-error" width="wide">
          <SickLeaveError />
        </ExampleWidth>
      ),
    },
    {
      id: "presets",
      title: "Date range with presets",
      notes: ["presets puts quick choices in the panel, beside the months from 640 wide and above them below it. dateRangePresets(today) gives the common ones; a preset ends the choice and closes the panel."],
      a11y: "The presets are buttons in a group named \"Quick choices\"; the one matching the chosen range has aria-pressed=\"true\".",
      code: source("presets"),
      render: (
        <ExampleWidth id="presets" width="wide">
          <StatementWithPresets />
        </ExampleWidth>
      ),
    },
    {
      id: "presets-custom",
      title: "Your own presets",
      notes: ["Any list of { label, range }: here the quarters of the year."],
      code: source("presets-custom"),
      render: (
        <ExampleWidth id="presets-custom" width="wide">
          <QuarterPresets />
        </ExampleWidth>
      ),
    },
    {
      id: "month",
      title: "Month and year",
      notes: ["MonthPicker: a contribution period is a month, not a day. People type MM/YYYY or pick from a year of months, 3 a row; the value is the 1st of the month and name submits YYYY-MM."],
      a11y: "The months are a grid: arrow keys move a month or a row, Home and End to the row's ends, Page Up and Page Down a year; the current month has aria-current=\"date\".",
      code: source("month"),
      render: (
        <ExampleWidth id="month" width="field">
          <ContributionMonth />
        </ExampleWidth>
      ),
    },
    {
      id: "month-declaration",
      title: "Employer: month to declare",
      notes: ["min and max limit the months: months outside them show faded and cannot be chosen."],
      code: source("month-declaration"),
      render: (
        <ExampleWidth id="month-declaration" width="field">
          <DeclarationMonth />
        </ExampleWidth>
      ),
    },
    {
      id: "month-french",
      title: "Month and year in French",
      notes: ["text translates the month names, the format and the button names."],
      code: source("month-french"),
      render: (
        <ExampleWidth id="month-french" width="field">
          <FrenchMonth />
        </ExampleWidth>
      ),
    },
    {
      id: "calendar",
      title: "Inline calendar",
      notes: ["Calendar on its own, on a page or in a panel. label names the grid."],
      code: source("calendar"),
      render: (
        <ExampleWidth id="calendar" width="fit">
          <InlineCalendar />
        </ExampleWidth>
      ),
    },
    {
      id: "time-slots",
      title: "Date and time slots",
      notes: ["Calendar with a TimeSlotGroup: the free times of the chosen day as radio chips, booked ones crossed out and disabled."],
      a11y: "TimeSlotGroup is a native radio group in a fieldset: arrow keys move between the free times.",
      code: source("time-slots"),
      render: (
        <ExampleWidth id="time-slots" width="fit">
          <TimeSlots />
        </ExampleWidth>
      ),
    },
    {
      id: "schedule",
      title: "Schedule an appointment",
      notes: ["A two-pane dialog: the calendar beside the times of the chosen day. Book appointment checks both and says which is missing."],
      code: source("schedule"),
      render: (
        <ExampleWidth id="schedule" width="fit">
          <ScheduleAppointment />
        </ExampleWidth>
      ),
    },
    {
      id: "submit",
      title: "Required, checked on submit",
      notes: ["An empty required date is flagged only on submit; a typed date that is not right is flagged when focus leaves the box. Only the first day of each month can be chosen here."],
      code: source("submit"),
      render: (
        <ExampleWidth id="submit" width="field">
          <RequiredOnSubmit />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "French",
      notes: ["text translates every word: months, weekdays, the format, the button names and the messages."],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="field">
          <FrenchDate />
        </ExampleWidth>
      ),
    },
    {
      id: "date-of-birth",
      title: "Date of birth",
      notes: ["max is today; defaultMonth opens the calendar near the likely year. Most people type a date of birth faster than they pick it."],
      code: source("hero"),
      render: (
        <ExampleWidth id="date-of-birth" width="field">
          <DateOfBirth />
        </ExampleWidth>
      ),
    },
    {
      id: "statement",
      title: "Statement period",
      notes: ["A range ending today at the latest, filled from a saved choice."],
      code: source("statement"),
      render: (
        <ExampleWidth id="statement" width="wide">
          <StatementPeriod />
        </ExampleWidth>
      ),
    },
    {
      id: "employer",
      title: "Employee's first day of work",
      notes: ["An employer registers an employee: the date contributions are due from."],
      code: source("employer"),
      render: (
        <ExampleWidth id="employer" width="field">
          <EmployeeStartDate />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="date-picker"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="field">
            <DateOfBirth />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/incident-date.tsx",
        code: usageCode,
        intro: (
          <>
            A date field people can type in (DD/MM/YYYY) or fill from a calendar. Give it a <Code>label</Code>, set <Code>min</Code> and <Code>max</Code> where the date has limits, and a{" "}
            <Code>name</Code> to submit it as YYYY-MM-DD.
          </>
        ),
        guidance: [
          "Always let people type the date. A date of birth or a date on a document is faster to type than to pick.",
          "Set max to today for dates in the past (birth, incident, employment) and min to today for dates in the future (appointments).",
          'Mark days that cannot be chosen with isDateUnavailable, and say why in the hint ("Our offices are open Monday to Friday").',
          "Two dates that belong together (a period) are one DateRangePicker, never two separate DatePickers.",
          "A month (a contribution period, a declaration) is a MonthPicker, never a DatePicker on the 1st.",
          "Give a range presets when people mostly ask for the same periods (statements, reports); keep them to six at most.",
          "The free times of an appointment are a TimeSlotGroup beside or under the calendar; a time someone recalls (an accident) is a TimeInput.",
          'Errors say what to do: "Enter a date on or before 27/11/2026", never "Invalid date".',
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
