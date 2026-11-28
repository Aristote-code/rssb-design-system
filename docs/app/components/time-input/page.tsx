import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { BasicTime } from "./_examples/basic";
import { AccidentDateTime } from "./_examples/date-and-time";
import { DisabledTime } from "./_examples/disabled";
import { AdmissionTime } from "./_examples/facility";
import { FilledTime } from "./_examples/filled";
import { FrenchTime } from "./_examples/french";
import { AccidentTime } from "./_examples/hero";
import { KinyarwandaTime } from "./_examples/kinyarwanda";
import { VisitTime } from "./_examples/min-max";
import { TimeError } from "./_examples/product-error";
import { ReadOnlyTime } from "./_examples/read-only";
import { TimeSizes } from "./_examples/sizes";
import { TimeValidation } from "./_examples/validation";
import { WorkingHours } from "./_examples/working-hours";

export const metadata: Metadata = { title: "Time input" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "time-input", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const PARTS: { name: string; kind: string; what: string }[] = [
  {
    "name": "parseTime",
    "kind": "function",
    "what": "parseTime(\"9h30\") gives \"09:30\"; reads HH:MM, H:MM, 9h30, 9.30, 930 or an hour alone; null when it is not a time."
  },
  {
    "name": "TimeInputText",
    "kind": "type",
    "what": "placeholder, errorFormat, errorNotReal, errorBeforeMin, errorAfterMax. defaultTimeInputText is the English."
  }
];

function Parts() {
  return (
    <DocTable
      caption="Other exports of time-input.tsx"
      columns={[
        { label: "Export", width: "28%" },
        { label: "Kind", width: "14%" },
        { label: "What it is", width: "58%" },
      ]}
      rows={PARTS.map((p) => ({
        key: p.name,
        cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
      }))}
    />
  );
}

const usageCode = "import { TimeInput } from \"@/components/ui/time-input\";\n\nexport function AccidentTime() {\n  return <TimeInput label=\"Time of the accident\" required name=\"accidentTime\" />;\n}";

export default function TimeInputPage() {
  const examples: ComponentExample[] = [
    {
      id: "basic",
      title: "Basic",
      notes: ["An empty box shows the format, HH:MM. People type 14:30, 1430, 9h30 or 9.30; the box rewrites it as HH:MM when focus leaves."],
      code: source("basic"),
      render: (
        <ExampleWidth id="basic" width="field">
          <BasicTime />
        </ExampleWidth>
      ),
    },
    {
      id: "filled",
      title: "With a time",
      notes: ["value and defaultValue are \"HH:MM\" on the 24-hour clock."],
      code: source("filled"),
      render: (
        <ExampleWidth id="filled" width="field">
          <FilledTime />
        </ExampleWidth>
      ),
    },
    {
      id: "sizes",
      title: "Sizes",
      notes: ["sm 36, md 40 (default) and lg 48, the Button heights."],
      code: source("sizes"),
      render: (
        <ExampleWidth id="sizes" width="field">
          <TimeSizes />
        </ExampleWidth>
      ),
    },
    {
      id: "min-max",
      title: "Earliest and latest time",
      notes: ["min and max are \"HH:MM\"; a typed time outside them gets \"Enter a time at or after …\" when focus leaves. Say the limits in the hint."],
      code: source("min-max"),
      render: (
        <ExampleWidth id="min-max" width="field">
          <VisitTime />
        </ExampleWidth>
      ),
    },
    {
      id: "validation",
      title: "Typed time checked on blur",
      notes: ["A filled box is checked when focus leaves it: the format, then a real time (hours 00 to 23, minutes 00 to 59), then min and max. Once in error it is checked on every change."],
      a11y: "The message is also the input's custom validity, so the form's checkValidity() sees it.",
      code: source("validation"),
      render: (
        <ExampleWidth id="validation" width="field">
          <TimeValidation />
        </ExampleWidth>
      ),
    },
    {
      id: "error",
      title: "Error",
      notes: ["The product's own error, such as a required time left empty on submit, replaces the field's messages."],
      code: source("product-error"),
      render: (
        <ExampleWidth id="error" width="field">
          <TimeError />
        </ExampleWidth>
      ),
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: ["Faded, not focusable, not submitted."],
      code: source("disabled"),
      render: (
        <ExampleWidth id="disabled" width="field">
          <DisabledTime />
        </ExampleWidth>
      ),
    },
    {
      id: "read-only",
      title: "Read-only",
      notes: ["Shown but not editable: no fill; the hidden input still submits the time."],
      code: source("read-only"),
      render: (
        <ExampleWidth id="read-only" width="field">
          <ReadOnlyTime />
        </ExampleWidth>
      ),
    },
    {
      id: "date-and-time",
      title: "Member: date and time of a work accident",
      section: {"id": "in-screens", "title": "In RSSB screens"},
      notes: ["A DatePicker and a TimeInput side by side, stacked below 640. The date is picked or typed; the time is typed."],
      code: source("date-and-time"),
      render: (
        <ExampleWidth id="date-and-time" width="form">
          <AccidentDateTime />
        </ExampleWidth>
      ),
    },
    {
      id: "working-hours",
      title: "Employer: working hours",
      notes: ["Two times under one question: a Fieldset with Starts and Ends."],
      code: source("working-hours"),
      render: (
        <ExampleWidth id="working-hours" width="form">
          <WorkingHours />
        </ExampleWidth>
      ),
    },
    {
      id: "facility",
      title: "Health facility: time of admission",
      notes: ["Typed from the admission register, at lg on a tablet."],
      code: source("facility"),
      render: (
        <ExampleWidth id="facility" width="field">
          <AdmissionTime />
        </ExampleWidth>
      ),
    },
    {
      id: "french",
      title: "French",
      notes: ["text translates the format and the messages."],
      code: source("french"),
      render: (
        <ExampleWidth id="french" width="field">
          <FrenchTime />
        </ExampleWidth>
      ),
    },
    {
      id: "kinyarwanda",
      title: "Kinyarwanda",
      notes: ["A long label wraps; the box keeps its size."],
      code: source("kinyarwanda"),
      render: (
        <ExampleWidth id="kinyarwanda" width="field">
          <KinyarwandaTime />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="time-input"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="field">
            <AccidentTime />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/accident-time.tsx",
        code: usageCode,
        intro: <>A time of day someone knows or reads from a document, typed on the 24-hour clock. The value is <Code>"HH:MM"</Code>.</>,
        guidance: [
          "Use TimeInput for a time people recall or copy (an accident, an admission, a payment). For the free times of an appointment, use a TimeSlotGroup beside the Calendar.",
          "Always the 24-hour clock, as RSSB documents write times; there is no AM / PM.",
          "A date and a time that belong together sit side by side: a DatePicker, then the TimeInput.",
          "Set min and max for opening hours and say them in the hint.",
          "Never an Input with a pattern for a time: it neither reads 9h30 nor checks the hour.",
          "Errors say what to do: \"Enter the time of the accident\", never \"Invalid time\"."
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
