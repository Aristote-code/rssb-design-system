import type { Metadata } from "next";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code } from "@/components/docs/Typography";
import { Phone, Screen } from "../_patterns/shell";
import { DuplicateMember } from "./_examples/desktop";
import { SurvivorsComparePhone } from "./_examples/phone";
import { CompareFailed, CompareLoading, CompareNoAccess, CompareNothing, CompareResolved } from "./_examples/states";

export const metadata: Metadata = { title: "Reconciliation" };

const ID = "reconciliation";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "Reconciliation",
  purpose: "An officer compares two or three versions of the same thing and settles which is right: duplicate member records, applicants who claim the same dependants, a declaration against the payroll.",
  layout: { code: "L4", name: "Review and decide", anchor: "l4-review" },
  examples: [
    {
      id: "duplicates",
      title: "Staff: resolving a duplicate member at 1280",
      notes: [
        "Both records in one Table, one column each, and a word for every row: Same or Differs. The choice is a RadioGroup of selectable cards with what each record holds; the reason goes in the member's history.",
        "Press Merge records without a choice: the group shows its error. Choose a record, then Merge records: a Modal says what moves and that it cannot be undone.",
      ],
      code: src("desktop"),
      render: (
        <ExampleWidth id="duplicates" width="full">
          <Screen id="reconcile-desktop" variant="staff" current="queue">
            <DuplicateMember />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "applicants-phone",
      title: "Staff: comparing two survivors' claims at 390",
      notes: ["The Table stacks: one card per dependant, with what each applicant claimed, the civil register and the result in words. The count and the decision stay in the sticky footer."],
      code: src("phone"),
      render: (
        <ExampleWidth id="applicants-phone" width="form">
          <Phone id="reconcile-phone" variant="staff" current="queue">
            <SurvivorsComparePhone />
          </Phone>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/reconcile-two-screens", check: "review", text: <>Don&apos;t make the officer compare across two tabs, two pages or two Drawers: the versions sit side by side in one Table, one column each.</> },
    { rule: "pattern/reconcile-colour-only", check: "lint", text: <>Don&apos;t mark a difference by colour alone (red text, a tinted cell, a dot): every row says Same or Differs in a Badge with its icon.</> },
    { rule: "pattern/reconcile-unnamed-columns", check: "review", text: <>Don&apos;t head a column &quot;A&quot; and &quot;B&quot;: name each version by its source and number (Record 10233419K, Civil register, Habimana Paul).</> },
    { rule: "pattern/reconcile-auto-decide", check: "review", text: <>Don&apos;t merge or choose automatically on a match: the system finds the possible match; the officer decides, with a reason.</> },
    { rule: "pattern/reconcile-choice-buttons", check: "lint", text: <>Don&apos;t offer the choice as two Buttons (Keep A, Keep B): one RadioGroup of CardSelectable options saying what each holds, then one decision Button.</> },
    { rule: "pattern/reconcile-silent-merge", check: "review", text: <>Don&apos;t merge without a Modal that says what moves, what closes and that it cannot be undone.</> },
    { rule: "pattern/reconcile-forced-merge", check: "review", text: <>Don&apos;t force a merge: Not the same person always works and is recorded too.</> },
    { rule: "pattern/reconcile-truncated", check: "lint", text: <>Don&apos;t truncate values in the comparison (<Code>truncate</Code>, <Code>line-clamp</Code>): the difference is often at the end of a name or a number.</> },
    { rule: "pattern/reconcile-no-count", check: "lint", text: <>Don&apos;t leave the officer to count: the footer&apos;s start says &quot;2 of 6 details differ&quot; in a status region.</> },
    { rule: "pattern/reconcile-too-many", check: "review", text: <>Don&apos;t compare more than three versions at once: pick two from the list first; four columns of values no longer read side by side.</> },
    { rule: "pattern/reconcile-footer-scrolls", check: "render", text: <>Don&apos;t let the decision scroll away under a long comparison: the ActionFooter is <Code>position=&quot;sticky&quot;</Code>.</> },
    { rule: "pattern/reconcile-no-history", check: "review", text: <>Don&apos;t lose the decision: who decided, when, which version and why go in the record&apos;s history.</> },
  ],
  dos: [
    "Say at the top why these versions were put together (Match on National ID).",
    "Put the details that decide it (ID number, date of birth) first in the Table.",
    "In each option, say what the person keeps: months of contributions, open claims.",
    "After the decision, show it in the header Badge and an Alert with who decided.",
    "Send what cannot be settled here to the team that can, with one Button.",
  ],
  anatomy: [
    { part: "PageHeader (record header)", what: "Back to the list of possible matches, the title, one status Badge with its icon, why they matched and when as meta." },
    { part: "Alert (info or warning)", what: "What the officer must settle, in one sentence." },
    { part: "Table (the comparison)", what: "One row per detail, one column per version named by its source, and a last column with Same or Differs as a Badge. Stacks on a phone." },
    { part: "RadioGroup of CardSelectable", what: "Which version to keep, each with a description of what it holds." },
    { part: "Textarea", what: "Why, for the history." },
    { part: "ActionFooter (sticky)", what: "start: the count of differences (role status). Not the same person (outline), Merge records (primary)." },
    { part: "Modal (the decision)", what: "What moves, what closes, that it cannot be undone; Cancel and the verb." },
  ],
  states: [
    { state: "Loading", what: "A Skeleton of the header and the comparison rows.", example: { id: "state-loading", title: "Loading", code: src("states", "CompareLoading"), render: <ExampleWidth id="state-loading" width="form"><CompareLoading /></ExampleWidth> } },
    { state: "Empty", what: "No possible matches in the queue: an EmptyState with NoResultsIllustration saying when new matches come.", example: { id: "state-empty", title: "Nothing to compare", code: src("states", "CompareNothing"), render: <ExampleWidth id="state-empty" width="form"><CompareNothing /></ExampleWidth> } },
    { state: "No results", what: "A search of the possible matches finds nothing: the List page's no-results state, with the search kept." },
    { state: "Error", what: "The merge did not save: an assertive Alert says nothing moved; the choice and the reason are kept.", example: { id: "state-error", title: "The merge did not save", code: src("states", "CompareFailed"), render: <ExampleWidth id="state-error" width="form"><CompareFailed /></ExampleWidth> } },
    { state: "Permission denied", what: "Someone who may not merge: an EmptyState with NoAccessIllustration, who can, and what this person can still do.", example: { id: "state-no-access", title: "Not allowed to merge", code: src("states", "CompareNoAccess"), render: <ExampleWidth id="state-no-access" width="form"><CompareNoAccess /></ExampleWidth> } },
    { state: "Resolved", what: "An Alert success with who decided and what moved, and the way to the record that stays.", example: { id: "state-resolved", title: "Resolved", code: src("states", "CompareResolved"), render: <ExampleWidth id="state-resolved" width="form"><CompareResolved /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "The comparison Table at full width; the two option cards side by side." },
    { width: "640 to 1023", what: "The Table scrolls sideways inside its frame if the values are long; the option cards stay side by side." },
    { width: "Below 640", what: "The Table stacks (one card per detail or per person); the option cards stack; the footer's Buttons stack, the main one on top." },
  ],
  writing: [
    "Columns are named by source and number: \"Record 10233419K (2019)\", \"Civil register\".",
    "The result of a row is one word: \"Same\" or \"Differs\".",
    "Options start with the verb: \"Keep 10233419K\", and say what they hold.",
    "The Modal says what cannot be undone in those words.",
    "Kinyarwanda and French source names are long: column headings wrap; never abbreviate them.",
  ],
  a11y: [
    "The comparison has a caption; each version is a column header, so a screen reader reads the source with every value.",
    "Same and Differs are words in the Badge, with its icon; never colour alone.",
    "The choice is one RadioGroup with a legend; its error is linked and read on submit.",
    "The count of differences is a status region, and the decision Button points to it.",
    "The Modal traps focus and returns it to Merge records.",
  ],
  prompts: [
    { prompt: "compare applicants", build: "Reconciliation: the applicants as columns, one row per claimed detail or dependant, Same or Differs, then the decision." },
    { prompt: "resolve duplicate members", build: "Reconciliation: the two records side by side, the record to keep as selectable cards, a reason, Merge records with a Modal." },
    { prompt: "survivors claim the same dependants", build: "Reconciliation with the civil register as a third column; Ask for documents when it cannot be settled." },
    { prompt: "check a declaration against the payroll", build: "Reconciliation: declared and payroll as columns per employee, Differs rows first, then Accept or Send back." },
    { prompt: "side by side comparison screen", build: "Reconciliation: one Table, never two panels or two tabs, at most three versions." },
  ],
};

export default function ReconciliationPage() {
  return <PatternDocPage pattern={pattern} />;
}
