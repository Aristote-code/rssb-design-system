import type { Metadata } from "next";
import { DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code, P } from "@/components/docs/Typography";
import { Phone, Screen } from "../_patterns/shell";
import { MemberRecord } from "./_examples/desktop";
import { ClaimRecord } from "./_examples/phone";
import { EmployerAccount } from "./_examples/sections";
import { RecordEmptyTab, RecordLoading, RecordNotFound, RecordRestricted, RecordTabError } from "./_examples/states";

export const metadata: Metadata = { title: "Record detail" };

const ID = "record-detail";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "Record detail",
  purpose: "Everything about one record (a member, an employer, a claim, a case), read first and acted on second.",
  layout: { code: "L3", name: "Record detail", anchor: "l3-record" },
  examples: [
    {
      id: "staff-member",
      title: "Staff: a member's record at 1280",
      notes: [
        "The record's header: the way back, the holder icon, the name as the h1, one status Badge with its icon, the IDs as meta, two actions with the rest in a menu.",
        "Tabs, because the views are separate and people look at one at a time: overview, contributions, payments, notes. Facts are DescriptionLists in Cards; what happened is a Timeline; what people wrote is a Comment thread.",
      ],
      code: src("desktop"),
      render: (
        <ExampleWidth id="staff-member" width="full">
          <Screen id="record-desktop" variant="staff" current="members">
            <MemberRecord />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "member-phone",
      title: "Member: one claim at 390",
      notes: ["On a phone the record is one column, no Tabs: what to do now (an Alert with the action), the facts, the history and the documents."],
      code: src("phone"),
      render: (
        <ExampleWidth id="member-phone" width="form">
          <Phone id="record-phone" variant="member" current="claims">
            <ClaimRecord />
          </Phone>
        </ExampleWidth>
      ),
    },
    {
      id: "employer-sections",
      title: "Staff: an employer's account with a section nav",
      notes: ["One long page people read top to bottom and check section by section: a SectionNav beside the sections instead of Tabs. A count in the error tone points at the section with a problem."],
      code: src("sections"),
      render: (
        <ExampleWidth id="employer-sections" width="full">
          <Screen id="record-sections" variant="staff" current="members">
            <EmployerAccount />
          </Screen>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/record-one-status", check: "lint", text: <>Don&apos;t put more than one status Badge in the header: the record has one status now; its history is a Timeline.</> },
    { rule: "pattern/record-hand-built-pairs", check: "lint", text: <>Don&apos;t hand-build label and value pairs (a <Code>{"<dl>"}</Code> or a div grid of text): use DescriptionList, with dates and amounts through its <Code>date</Code> and <Code>amount</Code> props.</> },
    { rule: "pattern/record-badge-icon", check: "lint", text: <>Don&apos;t use the dot on the record&apos;s Badge: record pages show the icon (<Code>showIcon</Code>), lists show the dot.</> },
    { rule: "pattern/record-tabs-and-sections", check: "lint", text: <>Don&apos;t combine Tabs and a SectionNav on one record, or put Tabs inside Tabs: pick one way through the record.</> },
    { rule: "pattern/record-raw-values", check: "review", text: <>Don&apos;t write dates and amounts as text (&quot;14/03/58&quot;, &quot;394654&quot;): the DescriptionList formats them for the language.</> },
    { rule: "pattern/record-second-navigation", check: "review", text: <>Don&apos;t draw a second side navigation inside the page for the record&apos;s views: Tabs or a SectionNav.</> },
    { rule: "pattern/record-header-actions", check: "lint", text: <>Don&apos;t put more than two Buttons in the header: the main one last, the rest behind an outline more Button and a Dropdown menu.</> },
    { rule: "pattern/record-history-as-table", check: "review", text: <>Don&apos;t list status changes as a table or a row of Badges: what happened, when and by whom is a Timeline.</> },
    { rule: "pattern/record-no-way-back", check: "render", text: <>Don&apos;t leave a record without its way back: <Code>backHref</Code> with the list&apos;s name one level down, Breadcrumbs two or more levels down.</> },
    { rule: "pattern/record-all-editable", check: "review", text: <>Don&apos;t turn the record into one big form: it reads first; edits go one card at a time (EditableCard) or in a Drawer form.</> },
    { rule: "pattern/record-hidden-empty-tab", check: "review", text: <>Don&apos;t hide a tab because it is empty: keep it in place with its EmptyState, so the record looks the same every time.</> },
    { rule: "pattern/record-notes-in-timeline", check: "review", text: <>Don&apos;t mix what people wrote into the Timeline: notes are a Comment thread; events are the Timeline.</> },
  ],
  dos: [
    "Title the page with the record's name or reference, as stored: \"Kamikazi Eliane\", \"Claim CLM-2026-0142\".",
    "Put the IDs people quote on the phone (RSSB number, National ID) in the header's meta.",
    "Lead with what the reader must do now (an Alert with its action), then the facts.",
    "Keep each Card to one subject, titled with a noun.",
    "Show the same tabs in the same order on every record of a kind.",
  ],
  extra: [
    {
      id: "tabs-or-section-nav",
      title: "Tabs or a section nav",
      body: (
        <>
          <P>Choose once per kind of record, and use the same on every record of that kind.</P>
          <DocTable
            caption="Tabs or a section nav"
            columns={[{ label: "Use", width: "20%" }, { label: "When" }, { label: "For example", width: "30%" }]}
            rows={[
              { key: "tabs", cells: ["Tabs", "The views are separate and people look at one at a time; each view makes sense alone; two to six views.", "A member's overview, contributions, payments, notes."] },
              { key: "section-nav", cells: ["SectionNav", "One long page read top to bottom, or checked section by section; sections refer to each other; it is printed or reviewed as a whole; three or more sections.", "An employer's account during an inspection; a case summary."] },
              { key: "neither", cells: ["Neither", "Fewer than three sections, or a phone screen: one column of Cards under the header.", "A member's claim on a phone."] },
            ]}
          />
        </>
      ),
    },
  ],
  anatomy: [
    { part: "PageHeader (record header)", what: "backHref and backLabel (or Breadcrumbs), the avatar or icon, the name as the h1, one Badge size md with showIcon, meta for IDs, at most two actions." },
    { part: "Alert (optional)", what: "What the reader must do now, with its one action. Only when there is something to do." },
    { part: "Tabs or SectionNav", what: "The record's views (Tabs) or its sections (SectionNav). PageHeader divider off above Tabs." },
    { part: "Cards with DescriptionList", what: "One subject per Card, titled with a noun; two columns of facts from 1024." },
    { part: "Timeline", what: "What happened to the record: status changes, payments, documents." },
    { part: "Comment thread", what: "What people wrote: notes from officers and the call centre, internal ones marked." },
    { part: "DocumentItem list", what: "Files on the record, with download links." },
  ],
  states: [
    { state: "Loading", what: "A Skeleton of the header and the first Card, never a spinner over the whole page.", example: { id: "state-loading", title: "Loading", code: src("states", "RecordLoading"), render: <ExampleWidth id="state-loading" width="wide"><RecordLoading /></ExampleWidth> } },
    { state: "Empty", what: "A tab with nothing yet keeps its place and shows an EmptyState sm with its drawing.", example: { id: "state-empty", title: "Empty tab, with its illustration", code: src("states", "RecordEmptyTab"), render: <ExampleWidth id="state-empty" width="form"><RecordEmptyTab /></ExampleWidth> } },
    { state: "No results", what: "A search inside a tab (payments, notes) that matches nothing: EmptyState no-results under the kept search, as on a List page." },
    { state: "Error", what: "One tab or card could not load: an EmptyState error in its place with Try again; the rest of the record still works. A record that does not exist is the not-found error page.", example: { id: "state-error", title: "A tab that could not load", code: src("states", "RecordTabError"), render: <ExampleWidth id="state-error" width="form"><RecordTabError /></ExampleWidth> } },
    { state: "Permission denied", what: "Part of the record is restricted: an EmptyState with NoAccessIllustration saying who can read it. The whole record not theirs: the forbidden error page.", example: { id: "state-no-access", title: "A restricted part", code: src("states", "RecordRestricted"), render: <ExampleWidth id="state-no-access" width="form"><RecordRestricted /></ExampleWidth> } },
    { state: "Not found", what: "A wrong link or a merged record: ErrorPage not-found inShell, with a way to search.", example: { id: "state-not-found", title: "Not found", code: src("states", "RecordNotFound"), render: <ExampleWidth id="state-not-found" width="wide"><RecordNotFound /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "Side navigation beside the page; DescriptionLists in two columns; Cards two across in a Grid; the SectionNav is a sticky rail." },
    { width: "640 to 1023", what: "Cards stack; the SectionNav becomes a row above the sections that scrolls sideways; Tabs scroll sideways." },
    { width: "Below 640", what: "Header actions wrap under the title; DescriptionLists one column; member records drop Tabs for one column of sections." },
  ],
  writing: [
    "The title is the record's name or reference, never \"Member details\" or \"View claim\".",
    "Card titles are nouns (\"Personal details\", \"Pension\"); labels in DescriptionLists are short nouns too.",
    "Timeline entries say what happened in the past tense: \"November pension paid\".",
    "Kinyarwanda and French labels run longer: DescriptionList labels wrap above their values on narrow widths, never truncate.",
  ],
  a11y: [
    "The PageHeader title is the page's one h1; Card titles are h2 (h3 under a docs page) in order.",
    "Tabs follow the tabs pattern: one tab stop, arrow keys move, the count is read with its label.",
    "The SectionNav marks the section in view with aria-current and moves focus to the section heading.",
    "Status is a Badge with a word and an icon, never colour alone.",
    "The more Button is named for the record (\"More actions for Kamikazi Eliane\").",
  ],
  prompts: [
    { prompt: "member profile", build: "Staff record: header with RSSB number and National ID, Tabs (Overview, Contributions, Payments, Notes), Cards with DescriptionLists, a Timeline." },
    { prompt: "claim details with timeline", build: "Record of a claim: header with the status Badge, an Alert when the member must act, DescriptionList, Timeline, documents." },
    { prompt: "employer account page", build: "Record with a SectionNav: Company, Contacts, Compliance sections, the problem counted in the error tone." },
    { prompt: "call-centre case with notes", build: "Record with Tabs; the Notes tab is a Comment thread with internal notes. Finding the member first is the Lookup pattern." },
    { prompt: "show one pension application", build: "Record of the application. To decide on it, use Review and decide." },
    { prompt: "health facility profile", build: "Employer-style record with Tabs (Overview, Claims, Contracts)." },
  ],
};

export default function RecordDetailPage() {
  return <PatternDocPage pattern={pattern} />;
}
