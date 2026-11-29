import type { Metadata } from "next";
import { DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code, P } from "@/components/docs/Typography";
import { Phone, Screen } from "../_patterns/shell";
import { InjuryInvestigation } from "./_examples/desktop";
import { EmployerRegistrationPhone } from "./_examples/phone";
import { LongFormErrors, LongFormLoading, LongFormLocked, LongFormReadOnly, LongFormSaveStatus } from "./_examples/states";

export const metadata: Metadata = { title: "Long form" };

const ID = "long-form";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "Long form",
  purpose: "A long form on one page that people fill in over time and move around in: an injury investigation, an employer registration, a medical assessment.",
  layout: { code: "L5", name: "Form or wizard", anchor: "l5-form" },
  examples: [
    {
      id: "investigation",
      title: "Staff: injury investigation at 1280",
      notes: [
        "A SectionNav beside FormSections, so the officer can jump to any part. Type in a field: the footer's start says Saving…, then Saved with the time.",
        "Press Submit report with the time and What happened empty: the ErrorSummary appears on top and takes focus, each error is under its field in the same words, and the rail counts the sections with errors.",
      ],
      code: src("desktop"),
      render: (
        <ExampleWidth id="investigation" width="full">
          <Screen id="long-form-desktop" variant="staff" current="queue">
            <InjuryInvestigation />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "employer-phone",
      title: "Employer: registration at 390",
      notes: ["Below 1024 the SectionNav is a row above the form and the fields are one column; the saved status and Submit stay in the sticky footer."],
      code: src("phone"),
      render: (
        <ExampleWidth id="employer-phone" width="form">
          <Phone id="long-form-phone" variant="employer" current="dashboard">
            <EmployerRegistrationPhone />
          </Phone>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/longform-in-modal", check: "review", text: <>Don&apos;t put a long form in a Modal or a Drawer: it is a page.</> },
    { rule: "pattern/longform-disabled-submit", check: "lint", text: <>Don&apos;t disable Submit for missing or wrong input: validate on press, show the ErrorSummary on top and each error under its field.</> },
    { rule: "pattern/longform-wrong-structure", check: "review", text: <>Don&apos;t force a form people move around in into wizard steps, or put a SectionNav on a strict sequence: a SectionNav for one page of parts, a FormWizard for steps that depend on each other.</> },
    { rule: "pattern/longform-silent-autosave", check: "render", text: <>Don&apos;t save as people type without saying so: the footer&apos;s <Code>start</Code> shows Saving…, Saved at 10:42, or Not saved with what happens next, in a status region.</> },
    { rule: "pattern/longform-save-and-autosave", check: "review", text: <>Don&apos;t offer a Save button on a form that saves itself: one way of saving; the footer holds Close and Submit.</> },
    { rule: "pattern/longform-asterisk", check: "lint", text: <>Don&apos;t mark required fields with an asterisk: mark only &quot;(Optional)&quot;, which the fields draw themselves.</> },
    { rule: "pattern/longform-errors-once", check: "review", text: <>Don&apos;t show errors only in the summary, only under the fields or only in a Toast: both places, the same words.</> },
    { rule: "pattern/longform-nav-mismatch", check: "review", text: <>Don&apos;t label the SectionNav items differently from the section headings: word for word, in page order.</> },
    { rule: "pattern/longform-footer-not-sticky", check: "render", text: <>Don&apos;t let Submit scroll out of reach: the ActionFooter of a long form is <Code>position=&quot;sticky&quot;</Code>.</> },
    { rule: "pattern/longform-wide-rows", check: "lint", text: <>Don&apos;t put more than two fields in a row (no <Code>grid-cols-3</Code>): FormSection <Code>columns</Code> 1, or 2 for short related fields.</> },
    { rule: "pattern/longform-missing-target", check: "render", text: <>Don&apos;t point a SectionNav item or an ErrorSummary link at an id that is not on the page: every section has its id and heading, every error its field.</> },
    { rule: "pattern/longform-lost-work", check: "render", text: <>Don&apos;t lose what was typed when the person leaves, the session ends or the connection drops: save it, or keep it and ask.</> },
  ],
  dos: [
    "Split the form into FormSections of related questions, each with a noun title and, when it helps, one sentence on why it is asked.",
    "Put the SectionNav in a sticky column beside the form from 1024, with an icon on every item or none.",
    "Count errors per section in the rail (countTone error) after a submit.",
    "Say in the PageHeader description that answers save as people type.",
    "Keep Close and Submit in the sticky footer; the status sits at its start.",
  ],
  extra: [
    {
      id: "long-form-or-wizard",
      title: "Long form or wizard",
      body: (
        <>
          <P>Both use layout L5. Choose by how people fill it in.</P>
          <DocTable
            caption="Long form or wizard"
            columns={[{ label: "Use", width: "18%" }, { label: "When" }, { label: "For example", width: "30%" }]}
            rows={[
              { key: "long", cells: ["Long form", "One page of parts people fill in any order, over time, often coming back; the parts do not change each other.", "Injury investigation, medical assessment, employer registration by an officer."] },
              { key: "wizard", cells: ["Form wizard", "Three to six steps in a fixed order, a later step depends on an earlier answer, ending with a review step.", "Apply for a pension, report a workplace injury as an employer."] },
              { key: "short", cells: ["Short form", "Up to about eight fields: one page, no SectionNav, no steps.", "Change a phone number, add a dependant (in a Drawer)."] },
            ]}
          />
        </>
      ),
    },
  ],
  anatomy: [
    { part: "PageHeader", what: "The way back to the record, the form's name as the h1, one sentence that says it saves as you type." },
    { part: "SectionNav (sticky rail)", what: "One item per FormSection, the labels word for word; error counts after a submit." },
    { part: "ErrorSummary", what: "On top of the form after a failed submit, focused, one link per error." },
    { part: "FormSection", what: "id, a heading, one or two columns of fields." },
    { part: "Fields", what: "Input, DatePicker, TimeInput, Select, RadioGroup, Textarea; required by default, \"(Optional)\" marked." },
    { part: "ActionFooter (sticky)", what: "start: the save status (role status). Close (outline), Submit (primary, never disabled)." },
  ],
  states: [
    { state: "Loading", what: "Opening a saved form: a Skeleton of the first section.", example: { id: "state-loading", title: "Loading", code: src("states", "LongFormLoading"), render: <ExampleWidth id="state-loading" width="form"><LongFormLoading /></ExampleWidth> } },
    { state: "Saving and saved", what: "The footer's start: Saving…, Saved at 10:42, or Not saved with what happens next.", example: { id: "state-saving", title: "Save status", code: src("states", "LongFormSaveStatus"), render: <ExampleWidth id="state-saving" width="wide"><LongFormSaveStatus /></ExampleWidth> } },
    { state: "Empty", what: "A new form starts with its fields empty and no EmptyState; values the system knows are filled in." },
    { state: "No results", what: "Not on this page: a form has no search." },
    { state: "Error", what: "After Submit: the ErrorSummary on top, each error under its field, the sections counted in the rail.", example: { id: "state-error", title: "Errors on submit", code: src("states", "LongFormErrors"), render: <ExampleWidth id="state-error" width="form"><LongFormErrors /></ExampleWidth> } },
    { state: "Permission denied", what: "Sent or not theirs to edit: read only, with an Alert saying when and by whom, and where changes go.", example: { id: "state-read-only", title: "Read only after sending", code: src("states", "LongFormReadOnly"), render: <ExampleWidth id="state-read-only" width="form"><LongFormReadOnly /></ExampleWidth> } },
    { state: "Locked", what: "Someone else is editing: an Alert warning with who and since when; read only until they close it.", example: { id: "state-locked", title: "Someone else is editing", code: src("states", "LongFormLocked"), render: <ExampleWidth id="state-locked" width="form"><LongFormLocked /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "The SectionNav is a sticky rail beside the form; FormSections may hold two short fields in a row." },
    { width: "640 to 1023", what: "The SectionNav becomes a row above the form that scrolls sideways; fields keep up to two columns." },
    { width: "Below 640", what: "One column of fields; the footer stacks Submit on top of Close, with the status above them." },
  ],
  writing: [
    "Section titles are nouns: \"The accident\", \"Witnesses\", \"Findings\".",
    "Labels ask for one thing; hints say what a good answer has: \"What the worker was doing, what failed, and why.\"",
    "Errors say how to fix it: \"Enter the time of the accident\", the same words in the summary and under the field.",
    "The save status is short and has the time: \"Saved at 10:42\".",
    "Submit says what is sent: \"Submit report\", never \"Submit\" alone. Kinyarwanda and French labels wrap above their fields.",
  ],
  a11y: [
    "The save status is a polite status region; it does not move focus.",
    "After a failed submit, focus moves to the ErrorSummary; each link moves focus to its field and scrolls its label into view.",
    "The SectionNav marks the section in view and moves focus to its heading.",
    "Required fields are required in code; the fields mark \"(Optional)\" in their labels.",
    "FormSection headings are one level under the PageHeader title, in order.",
  ],
  prompts: [
    { prompt: "investigation form for an injury", build: "Long form: SectionNav rail, FormSections (accident, place, witnesses, findings), autosave status, sticky footer with Submit report." },
    { prompt: "medical assessment form", build: "Long form with sections per body system and a findings Textarea; read only after sending." },
    { prompt: "officer registers an employer", build: "Long form: company, address, contact person, bank account, as FormSections with a SectionNav." },
    { prompt: "form with many sections and autosave", build: "Long form with the save status in the ActionFooter start; no Save button." },
    { prompt: "edit a member's full profile", build: "Long form of the profile's parts; for one part at a time, EditableCard on the record." },
    { prompt: "apply for a pension step by step", build: "Not this pattern: Form wizard (steps in order, review at the end)." },
  ],
};

export default function LongFormPage() {
  return <PatternDocPage pattern={pattern} />;
}
