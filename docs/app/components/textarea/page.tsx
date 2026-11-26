import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, loadSpec, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { AccidentAtWork } from "./_examples/accident-claim";
import { HomeAddress } from "./_examples/address-details";
import { AppealAgainstDecision } from "./_examples/appeal-reason";
import { HowItHappened } from "./_examples/auto-grow";
import { MessageToRssb } from "./_examples/character-limit";
import { DependantDetails } from "./_examples/count-threshold";
import { OtherReason } from "./_examples/disabled";
import { RecordNotes } from "./_examples/employee-note";
import { AppealReasonMissing } from "./_examples/with-error";
import { HealthFacilityComplaint } from "./_examples/facility-complaint";
import { AppealReason as HeroAppealReason } from "./_examples/hero";
import { WhatHappened } from "./_examples/hint";
import { WhatHappenedTooShort } from "./_examples/hint-and-error";
import { AccidentDescriptionInFrench } from "./_examples/long-labels";
import { AnythingElse } from "./_examples/optional";
import { ContributionQuery } from "./_examples/over-limit";
import { SubmittedReason } from "./_examples/read-only";
import { AppealReason } from "./_examples/required";
import { WitnessStatement } from "./_examples/resize";
import { ShortAndLongAnswers } from "./_examples/rows";
import { TextareaStates } from "./_examples/states";
import { ContactSupport } from "./_examples/support-message";
import { AppealInThreeLanguages } from "./_examples/translated";
import "./states.css";

export const metadata: Metadata = { title: "Textarea" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "textarea", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const LIMIT = 1000;

export function WhatHappened({ onSave }: { onSave: (text: string) => void }) {
  const [text, setText] = React.useState("");
  const [error, setError] = React.useState<string>();
  const check = (t: string) => {
    if (!t.trim()) return "Describe what happened";
    if (t.length > LIMIT) return "Description of what happened must be 1,000 characters or less";
    return undefined;
  };

  return (
    <form
      noValidate
      className="grid gap-24"
      onSubmit={(event) => {
        event.preventDefault();
        const problem = check(text);
        setError(problem);
        if (!problem) onSave(text);
      }}
    >
      <Textarea
        label="Describe what happened"
        hint="Say what you were doing, where you were and how you were hurt"
        required
        characterLimit={LIMIT}
        maxRows={12}
        name="whatHappened"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          if (error) setError(check(event.target.value));
        }}
        error={error}
      />
      <div className="flex gap-8">
        <Button type="submit">Continue</Button>
      </div>
    </form>
  );
}`;

/* Messages for over-limit and empty answers: one row each. */
const MESSAGES: { field: string; good: string; avoid: string }[] = [
  { field: "Reason for your appeal, too long", good: "Reason for your appeal must be 1,000 characters or less", avoid: "Too many characters" },
  { field: "Reason for your appeal, empty", good: "Enter the reason for your appeal", avoid: "This field is required" },
  { field: "Describe what happened, too short to act on", good: "Say what you were doing when you hurt your hand, and where you were", avoid: "Invalid description" },
  { field: "Your message, too long", good: "Your message must be 800 characters or less", avoid: "Maximum length exceeded!" },
];

function Messages() {
  return (
    <DocTable
      caption="Error messages for a Textarea"
      columns={[
        { label: "Field", width: "30%" },
        { label: "Write", width: "40%" },
        { label: "Not", width: "30%" },
      ]}
      rows={MESSAGES.map((m) => ({
        key: m.field,
        cells: [<CellText key="f">{m.field}</CellText>, <CellText key="g">{m.good}</CellText>, <CellText key="a">{m.avoid}</CellText>],
      }))}
    />
  );
}

/* The other exports of textarea.tsx. */
const PARTS: { name: string; kind: string; what: string }[] = [
  {
    name: "FieldTextProvider (field.tsx)",
    kind: "component",
    what: "Sets the words of every form control, the count's among them: charactersRemaining(count) and charactersTooMany(count), functions so each language picks its plural (\"You have 120 characters remaining\", \"You have 1 character too many\" in English, defaultFieldText). Words with functions are set from a client component.",
  },
];

function Parts() {
  return (
    <DocTable
      caption="Other exports of textarea.tsx"
      columns={[
        { label: "Part", width: "26%" },
        { label: "Kind", width: "12%" },
        { label: "What it does", width: "62%" },
      ]}
      rows={PARTS.map((p) => ({
        key: p.name,
        cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
      }))}
    />
  );
}

export default function TextareaPage() {
  const spec = loadSpec("textarea");
  const examples: ComponentExample[] = [
    /* ---- Label, hint and error ---- */
    {
      id: "optional",
      title: "Optional",
      notes: [
        'The smallest Textarea: a label and the box, 4 apart, 4 rows tall. The label is the question as a noun phrase in sentence case, always visible above the box. Leave required off and "(Optional)" follows the label, so people know they can skip it.',
      ],
      a11y: '"(Optional)" is read as part of the label: "Anything else you want to tell us (Optional)".',
      code: source("optional"),
      render: <ExampleWidth id="optional" width="form"><AnythingElse /></ExampleWidth>,
    },
    {
      id: "required",
      title: "Required",
      notes: ["required shows no mark and sets required and aria-required on the textarea. No asterisk, no red dot."],
      a11y: 'Screen readers announce "required" from the attribute: "Reason for your appeal, required".',
      code: source("required"),
      render: <ExampleWidth id="required" width="form"><AppealReason /></ExampleWidth>,
    },
    {
      id: "with-hint",
      title: "With a hint",
      notes: [
        "One short sentence under the box, 4 below it, at the start of the line: what to write and what to leave out. Free text is hard to start, so a hint that names the parts of a good answer (what, where, how) is worth more here than on a one-line field. Prefer it to a placeholder, which disappears as soon as someone types.",
      ],
      code: source("hint"),
      render: <ExampleWidth id="with-hint" width="form"><WhatHappened /></ExampleWidth>,
    },
    {
      id: "with-error",
      title: "With an error",
      notes: [
        "The error sits under the box in place of the hint: the status-error icon, the message in text-error, and a red edge on the box. What the person wrote stays in the box.",
        'Say what is missing or wrong and how to fix it. An over-limit answer gets its error on submit in the words of the label: "{Label} must be {limit} characters or less", with the number written as the page writes numbers (1,000). Never "Invalid", "This field is required", "Please" or "Sorry".',
      ],
      a11y: 'The textarea gets aria-invalid, and aria-describedby names the error, read as "Error: Enter the reason for your appeal" when the field gets focus.',
      code: source("with-error"),
      render: (
        <ExampleWidth id="with-error" width="full">
          <div className="grid gap-24">
            <ExampleWidth id="with-error-field" width="form">
              <AppealReasonMissing />
            </ExampleWidth>
            <Messages />
          </div>
        </ExampleWidth>
      ),
    },
    {
      id: "hint-and-error",
      title: "Error in place of the hint",
      notes: [
        "The error takes the hint's place under the box while it shows, so the line under the box never grows to two messages. Write the error so it names what the answer still needs.",
      ],
      a11y: "aria-describedby names the error while it shows, else the hint: one message, read when the field gets focus.",
      code: source("hint-and-error"),
      render: <ExampleWidth id="hint-and-error" width="form"><WhatHappenedTooShort /></ExampleWidth>,
    },
    /* ---- Character limit ---- */
    {
      id: "character-limit",
      title: "Character limit",
      notes: [
        "characterLimit puts the count at the end of the line under the box, the hint at its start: \"89/500\", characters typed, then the limit. It updates as people type.",
        "Use a limit only when the service truly has one (a database column, a letter template). Most free text needs none.",
      ],
      a11y: 'The count is in aria-describedby after the hint or error, in words for screen readers ("You have 411 characters remaining"), so it is read when the field gets focus. While people type, a polite status repeats it once they pause for a second, never on every key.',
      code: source("character-limit"),
      render: <ExampleWidth id="character-limit" width="form"><MessageToRssb /></ExampleWidth>,
    },
    {
      id: "over-the-limit",
      title: "Over the limit",
      notes: [
        "The limit is soft: people can type or paste past it and nothing is cut. A pasted statement that runs over keeps every word, and the person chooses what to remove. The count turns text-error and the box turns red; screen readers hear by how much (\"You have 75 characters too many\").",
        "Keep the submit button enabled. On submit, refuse the answer with an error under the box, as in Reason for an appeal below.",
      ],
      a11y: "Over the limit the textarea gets aria-invalid, and the count in its description says the overrun in words: colour is never the only cue.",
      code: source("over-limit"),
      render: <ExampleWidth id="over-the-limit" width="form"><ContributionQuery /></ExampleWidth>,
    },
    {
      id: "count-threshold",
      title: "Count near the limit only",
      notes: [
        "countThreshold shows the count only once the text reaches that share of the limit: 0.75 shows it from 225 of 300 characters. Its place under the box is kept, so nothing moves when it appears. The hint says the limit (\"Up to 300 characters\") until then. Type past 225 characters to see it.",
        "Use it when most answers are far shorter than the limit, so the count does not distract.",
      ],
      a11y: "Below the threshold the count is hidden from everyone and not announced; the hint carries the limit.",
      code: source("count-threshold"),
      render: <ExampleWidth id="count-threshold" width="form"><DependantDetails /></ExampleWidth>,
    },

    /* ---- Height ---- */
    {
      id: "rows",
      title: "Rows",
      notes: [
        "rows sets how many lines show before any typing: the starting and smallest height. Match it to the answer you expect, so the box itself tells people how much to write: 2 rows for a name or a short reason, 8 for an account of what happened. The default is 4 (112 tall).",
        "There is no size prop: the text is the md field type (content-regular 16/24) and the first line sits where an md Input's value sits. One row is 40 tall, the md Input and Button height; for a one-line answer use Input.",
      ],
      code: source("rows"),
      render: <ExampleWidth id="rows" width="form"><ShortAndLongAnswers /></ExampleWidth>,
    },
    {
      id: "resize",
      title: "Drag to make it taller",
      notes: [
        "Without maxRows the box has a resize handle in its bottom corner: drag it down to see more of a long answer. It resizes up and down only, never sideways, and never smaller than rows lines. The text scrolls inside the box when it is longer.",
      ],
      code: source("resize"),
      render: <ExampleWidth id="resize" width="form"><WitnessStatement /></ExampleWidth>,
    },
    {
      id: "auto-grow",
      title: "Grows with the text",
      notes: [
        "maxRows makes the box grow with the text, from rows lines up to maxRows lines; past that it scrolls inside. There is no resize handle. Press Enter to add a line and watch it grow. Prefer it on phones, where a resize handle is too small to drag, and in forms people fill on both.",
      ],
      a11y: "The page does not jump while the box grows: the caret stays where it was. Enter adds a line; it never submits the form.",
      code: source("auto-grow"),
      render: <ExampleWidth id="auto-grow" width="form"><HowItHappened /></ExampleWidth>,
    },

    /* ---- Read-only and disabled ---- */
    {
      id: "read-only",
      title: "Read-only",
      notes: [
        'Shown and sent with the form, but not editable: no fill, a light edge, the text at full contrast, still focusable and scrollable. A read-only answer is not something the person gives now, so the label shows no "(Optional)". Say in the hint how to change it.',
      ],
      code: source("read-only"),
      render: <ExampleWidth id="read-only" width="form"><SubmittedReason /></ExampleWidth>,
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: [
        "Only for a field that does not apply yet, with the reason in the hint. The label and hint keep their colours; the box turns bg-subtle, loses its resize handle, and cannot be focused or sent. Often it is better to show the field only when it applies.",
      ],
      code: source("disabled"),
      render: <ExampleWidth id="disabled" width="form"><OtherReason /></ExampleWidth>,
    },
    {
      id: "states",
      title: "States",
      notes: spec.states.map((s) => (
        <>
          <strong>{s.name}</strong>: {s.trigger} {s.behaviour}
        </>
      )),
      code: source("states"),
      render: (
        <ExampleWidth id="states" width="wide">
          <TextareaStates />
        </ExampleWidth>
      ),
    },

    /* ---- Words ---- */
    {
      id: "translated",
      title: "Words in Kinyarwanda and French",
      notes: [
        'Pick a language. "(Optional)", the hidden "Error:", the count and its words come from one FieldTextProvider; they are functions of the count, so each language writes its own numbers and picks its own plural. Labels and hints are the form\'s own strings. All of them come from the product\'s translation files; set lang on the content.',
      ],
      code: source("translated"),
      render: <ExampleWidth id="translated" width="form"><AppealInThreeLanguages /></ExampleWidth>,
    },
    {
      id: "long-labels",
      title: "Long labels on a phone",
      notes: [
        "French and Kinyarwanda labels run up to half again as long as English. Drawn here 400 wide, about a phone's width: the label, hint and count wrap, and the box fills the width so lines of text are not cut short. Never fix the width of text or truncate a label.",
      ],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="form">
          <AccidentDescriptionInFrench />
        </ExampleWidth>
      ),
    },

    /* ---- RSSB forms ---- */
    {
      id: "accident-at-work",
      title: "Describe what happened: accident at work",
      notes: [
        "The first step of an occupational accident claim. Press Continue with the box empty: the error appears under it and focus moves to the textarea. Paste a long account: nothing is cut, the count turns red, and Continue gives \"Description of what happened must be 1,000 characters or less\". Shorten it and the error clears as you type.",
        "It grows from 5 lines up to 12, so on a phone the whole account stays in view.",
      ],
      a11y: "The error is not a live region: it is read with the field when focus lands on it. The status line beside the button announces the save.",
      code: source("accident-claim"),
      render: <ExampleWidth id="accident-at-work" width="form"><AccidentAtWork /></ExampleWidth>,
    },
    {
      id: "appeal",
      title: "Reason for an appeal",
      notes: [
        "The appeal as it looks after Send appeal with a reason that is too long: every word is still there, the count is red, screen readers hear how many characters to remove (51), and the error under the box says the limit. The decision being appealed is shown as text above the field, not as a read-only field.",
      ],
      code: source("appeal-reason"),
      render: <ExampleWidth id="appeal" width="form"><AppealAgainstDecision /></ExampleWidth>,
    },
    {
      id: "support-message",
      title: "Message to RSSB support",
      notes: [
        "A subject and a message. The hint says the limit and warns people not to share their PIN or password; the count appears only from 640 of 800 characters. The box grows from 6 to 14 lines.",
      ],
      code: source("support-message"),
      render: <ExampleWidth id="support-message" width="form"><ContactSupport /></ExampleWidth>,
    },
    {
      id: "record-notes",
      title: "Notes on an employee's record",
      notes: [
        "A staff tool on a desktop screen: earlier notes as text, then a New note field that starts at 3 lines and grows to 10. The hint says what a note is for and what it must not hold; the count shows only in the last tenth of the 1,000-character limit.",
      ],
      code: source("employee-note"),
      render: <ExampleWidth id="record-notes" width="wide"><RecordNotes /></ExampleWidth>,
    },
    {
      id: "address-details",
      title: "Address details without a street address",
      notes: [
        "Many members have no street name or house number. District, sector, cell and village say the area; a Textarea lets them say how to find the house in their own words. All of it is one question, so it sits in a Fieldset under one legend.",
      ],
      code: source("address-details"),
      render: <ExampleWidth id="address-details" width="wide"><HomeAddress /></ExampleWidth>,
    },
    {
      id: "facility-complaint",
      title: "Complaint about a health facility",
      notes: [
        "Press Send complaint with the form empty: both required fields show their errors and focus moves to the first. The complaint has a 2,000-character limit with the count from three quarters of it; what people would like to happen is optional and grows from 2 lines.",
      ],
      code: source("facility-complaint"),
      render: <ExampleWidth id="facility-complaint" width="form"><HealthFacilityComplaint /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="textarea"
      hero={{
        code: source("hero"),
        render: <ExampleWidth id="hero" width="form"><HeroAppealReason /></ExampleWidth>,
      }}
      usage={{
        path: "/app/claims/accident/what-happened.tsx",
        code: usageCode,
        intro: (
          <>
            Textarea is built on the Field parts: copy <a href="/components/field">field.tsx</a> beside textarea.tsx (with icon.tsx and icon-data.ts). Use it
            for an answer in people&apos;s own words that can run to more than one line: what happened, the reason for an appeal, a message, a note. For one
            line (a name, an ID, an amount), use <Code>Input</Code>.
          </>
        ),
        guidance: [
          'Label: a noun phrase in sentence case, no colon ("Reason for your appeal"). Hint: what to write and what to leave out, in one sentence.',
          'Mark only optional fields: without required the label ends with "(Optional)"; a required field shows no mark.',
          "Order is label, box, then one line: the hint (or the error in its place) at the start, the count at the end.",
          "Set rows to the length of answer you expect: the box's height tells people how much to write.",
          "Set maxRows on forms people fill on phones: the box grows with the text and needs no resize handle.",
          "Give a characterLimit only when the service has one. It is soft: never use maxLength, which cuts pasted text without telling anyone.",
          'Refuse an over-limit answer on submit with an error in the words of the label: "Reason for your appeal must be 1,000 characters or less". Count the way the component counts: every character, a line break as one.',
          "Keep the submit button enabled; validate on submit, then on every change once a field shows an error.",
          "Enter adds a line. Never submit a form on Enter in a textarea.",
          "Translate the count and the field's words with one FieldTextProvider, from the translation files.",
          "Never put an icon, a prefix or a button inside the box, and never use a placeholder as the label or the hint.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
