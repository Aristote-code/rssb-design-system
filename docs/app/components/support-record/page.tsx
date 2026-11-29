import type { Metadata } from "next";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code } from "@/components/docs/Typography";
import { Phone, Screen } from "../_patterns/shell";
import { CallCentreRecord } from "./_examples/desktop";
import { FieldRecordPhone } from "./_examples/phone";
import { SupportLooking, SupportNoAccess, SupportNoNotes, SupportNotFound } from "./_examples/states";

export const metadata: Metadata = { title: "Support record" };

const ID = "support-record";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "Support record",
  purpose: "A call-centre agent or field officer finds the person who is calling and helps them: look up, read the record, read and log the notes.",
  layout: { code: "L3", name: "Record detail", anchor: "l3-record" },
  examples: [
    {
      id: "call-centre",
      title: "Staff: call-centre record at 1280",
      notes: [
        "The Lookup stays at the top for the next caller. The record (header, Tabs) is on the left; the call notes are beside it, so the agent reads the last calls and logs this one on any tab.",
        "Write a note and post it: it appears first, with your name; Internal hides it from the member.",
      ],
      code: src("desktop"),
      render: (
        <ExampleWidth id="call-centre" width="full">
          <Screen id="support-desktop" variant="staff" current="members">
            <CallCentreRecord />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "field-phone",
      title: "Staff: a record in the field at 390",
      notes: ["One column in the order of the call: the header, the facts, then the notes with the composer. No Tabs and no side panel on a phone."],
      code: src("phone"),
      render: (
        <ExampleWidth id="field-phone" width="form">
          <Phone id="support-phone" variant="staff" current="members">
            <FieldRecordPhone />
          </Phone>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/support-search-page", check: "review", text: <>Don&apos;t make the agent go back to a search page for the next caller: the Lookup stays at the top of the record.</> },
    { rule: "pattern/support-notes-in-tab", check: "review", text: <>Don&apos;t hide the notes in a tab on a wide screen: the thread sits beside the record so it is read and written on any tab.</> },
    { rule: "pattern/support-notes-textarea", check: "lint", text: <>Don&apos;t build the notes from a Textarea and a list: CommentThread (author, time, Internal, edit your own).</> },
    { rule: "pattern/support-internal-unmarked", check: "lint", text: <>Don&apos;t let staff write notes the member could read without saying so: <Code>allowInternal</Code>, and internal notes carry the Internal Badge.</> },
    { rule: "pattern/support-search-fields", check: "review", text: <>Don&apos;t give one field per kind of number: one Lookup takes a National ID, an RSSB number or a phone number.</> },
    { rule: "pattern/support-edit-in-place", check: "review", text: <>Don&apos;t let an agent change bank details or an ID from the call screen: those changes are a form that checks documents (the Form or wizard pattern), opened from the record&apos;s actions.</> },
    { rule: "pattern/support-no-status", check: "lint", text: <>Don&apos;t open the record without its status: the header&apos;s Badge with its icon (Receiving pension, Payments stopped).</> },
    { rule: "pattern/support-not-found-blank", check: "review", text: <>Don&apos;t answer a search with a blank area: LookupResult says what was searched and what to try.</> },
    { rule: "pattern/support-two-records", check: "review", text: <>Don&apos;t open several callers&apos; records in tabs of the page: one caller at a time; the next Lookup replaces the record.</> },
    { rule: "pattern/support-notes-oldest-first", check: "review", text: <>Don&apos;t list notes oldest first: the newest is on top, where the agent reads first.</> },
    { rule: "pattern/support-protected-open", check: "review", text: <>Don&apos;t show a protected record to everyone: the permission-denied state names the team to pass the caller to.</> },
    { rule: "pattern/support-phone-panel", check: "render", text: <>Don&apos;t keep the side panel on a phone: below 1024 the notes follow the record in one column.</> },
  ],
  dos: [
    "Search by what callers know: their phone number works as well as an ID.",
    "Put the record's status and the next payment where the agent sees them first.",
    "Prefill the author and the time of a note; the agent writes only what was said.",
    "Use the same Tabs as the Record detail of that kind of record.",
    "Give a protected record a way to transfer the caller.",
  ],
  anatomy: [
    { part: "Lookup", what: "One field for a National ID, RSSB number or phone, always at the top." },
    { part: "PageHeader (record header)", what: "The person's name, the status Badge with its icon, the number and phone as meta." },
    { part: "Tabs", what: "Overview, Payments, Claims: views read one at a time (Record detail's rule)." },
    { part: "Card with DescriptionList", what: "The facts the caller asks about: the amount, the next payment, the bank." },
    { part: "Card with CommentThread", what: "Call notes beside the record: newest first, Internal for staff only, the composer at the top." },
  ],
  states: [
    { state: "Loading", what: "The Lookup's loading result: the field stays editable, the result says what it is looking up.", example: { id: "state-loading", title: "Looking up", code: src("states", "SupportLooking"), render: <ExampleWidth id="state-loading" width="form"><SupportLooking /></ExampleWidth> } },
    { state: "Empty", what: "No notes yet: the thread's EmptyState with NoMessagesIllustration; the composer is ready.", example: { id: "state-empty", title: "No notes yet", code: src("states", "SupportNoNotes"), render: <ExampleWidth id="state-empty" width="form"><SupportNoNotes /></ExampleWidth> } },
    { state: "No results", what: "Nobody found: LookupResult not-found with what was searched and what to try.", example: { id: "state-no-results", title: "Nobody found", code: src("states", "SupportNotFound"), render: <ExampleWidth id="state-no-results" width="form"><SupportNotFound /></ExampleWidth> } },
    { state: "Error", what: "The record or a note could not load or save: an Alert in that area with Try again; the note's words are kept." },
    { state: "Permission denied", what: "A protected record: an EmptyState with NoAccessIllustration and the team to transfer the caller to.", example: { id: "state-no-access", title: "Protected record", code: src("states", "SupportNoAccess"), render: <ExampleWidth id="state-no-access" width="form"><SupportNoAccess /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "The record and the notes Card side by side under the Lookup." },
    { width: "640 to 1023", what: "The notes Card moves under the record; the Tabs scroll sideways." },
    { width: "Below 640", what: "One column, no Tabs: header, facts, notes; the back link returns to the search." },
  ],
  writing: [
    "The Lookup's label lists what it takes: \"National ID, RSSB number or phone\".",
    "Notes say what was asked and what was done: \"Asked why the October pension was late. Paid on 2 November.\"",
    "Statuses are what the person is in: \"Receiving pension\", \"Payments stopped\".",
    "Times are relative today (\"10:42\") and dated after (\"12 Nov 2026\").",
    "Notes are written in the language of the call; the interface around them follows the agent's language.",
  ],
  a11y: [
    "The Lookup is a search form with its label; its result region is announced.",
    "The notes thread is a named region (Call notes for the person); each note has its author and time.",
    "Internal is a word in a Badge, never colour alone.",
    "Tabs follow the tabs pattern: arrow keys move, the panel is named by its tab.",
  ],
  prompts: [
    { prompt: "call-centre case with notes", build: "Support record: Lookup at the top, record with Tabs, CommentThread beside it." },
    { prompt: "member profile / find a member", build: "Support record for the call centre; Record detail when the person is opened from a list." },
    { prompt: "customer service screen", build: "Support record: one Lookup for ID or phone, the status first, notes newest first." },
    { prompt: "log a phone call on a member", build: "The notes Card of the Support record: post a note, Internal for staff only." },
    { prompt: "field officer looks up a pensioner", build: "Support record on a phone: one column, header, facts, notes." },
  ],
};

export default function SupportRecordPage() {
  return <PatternDocPage pattern={pattern} />;
}
