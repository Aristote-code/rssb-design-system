import type { Metadata } from "next";
import { DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code, P } from "@/components/docs/Typography";
import { Phone, Screen } from "../_patterns/shell";
import { InjuryClaimReview } from "./_examples/desktop";
import { InvalidityReviewPhone } from "./_examples/phone";
import { ReviewLoading, ReviewLocked, ReviewNoDocuments, ReviewOwnCase, ReviewSaveFailed, ReviewWaiting } from "./_examples/states";

export const metadata: Metadata = { title: "Review and decide" };

const ID = "review-and-decide";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "Review and decide",
  purpose: "An officer checks a case and decides on it: maker-checker approval, a benefit decision, document review.",
  layout: { code: "L4", name: "Review and decide", anchor: "l4-review" },
  examples: [
    {
      id: "maker-checker",
      title: "Staff: maker-checker review at 1280",
      notes: [
        "What the maker changed comes first (a Table of before and after), then the case read-only, the documents and the decision log. Press Review on a document: it opens in a Drawer with the case still in view.",
        "Approve stays disabled until every document is reviewed, with the count beside it. Review the two waiting documents, then Approve: the decision opens in a Modal from the page, and the decision log records it.",
      ],
      code: src("desktop"),
      render: (
        <ExampleWidth id="maker-checker" width="full">
          <Screen id="review-desktop" variant="staff" current="queue">
            <InjuryClaimReview />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "officer-phone",
      title: "Staff: a case below 1024, at 390",
      notes: ["The section rail becomes a row above the sections; the footer stays at the foot of the screen and keeps the reason beside the disabled Approve (shown alone here; Request changes sits before it). On a phone the footer's Buttons stack, the main one on top."],
      code: src("phone"),
      render: (
        <ExampleWidth id="officer-phone" width="form">
          <Phone id="review-phone" variant="staff" current="queue">
            <InvalidityReviewPhone />
          </Phone>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/review-document-in-modal", check: "lint", text: <>Don&apos;t review a document in a Modal or on a new page: each document opens in a Drawer (size lg), so the case stays in view.</> },
    { rule: "pattern/review-decide-in-drawer", check: "lint", text: <>Don&apos;t put Approve, Reject or Request changes in a Drawer: the Drawer saves the review of one document; the decision is a Modal opened from the page&apos;s footer.</> },
    { rule: "pattern/review-gate-without-reason", check: "lint", text: <>Don&apos;t disable Approve without its reason beside it: the footer&apos;s <Code>start</Code> says &quot;2 of 3 documents reviewed&quot; in a status region, and Approve points to it with <Code>aria-describedby</Code>.</> },
    { rule: "pattern/review-gate-other-buttons", check: "review", text: <>Don&apos;t disable anything else to steer the officer: Approve is the one work-gated action; Request changes and Reject always work.</> },
    { rule: "pattern/review-stacked-overlays", check: "render", text: <>Don&apos;t open a Modal on top of the Drawer, or a second Drawer: close the Drawer first; a second step replaces the Modal&apos;s content.</> },
    { rule: "pattern/review-reject-without-reason", check: "review", text: <>Don&apos;t reject or send back without a reason: the Modal asks for one (a Select of reasons and a note), and the person is told it.</> },
    { rule: "pattern/review-no-what-changed", check: "review", text: <>Don&apos;t make the checker hunt for the maker&apos;s changes: show what changed first, before and after, and who changed it.</> },
    { rule: "pattern/review-no-decision-log", check: "review", text: <>Don&apos;t decide without recording it: every decision goes in the Timeline decision log with who, when, the decision and the note.</> },
    { rule: "pattern/review-maker-approves", check: "review", text: <>Don&apos;t let the officer who prepared a case approve it: show why the decision is someone else&apos;s, instead of a disabled or missing button with no word.</> },
    { rule: "pattern/review-editable-case", check: "review", text: <>Don&apos;t let the checker edit the case on the review page: it is read-only; corrections go back to the maker with Request changes.</> },
    { rule: "pattern/review-footer-not-sticky", check: "render", text: <>Don&apos;t let the decision scroll out of reach on a long case: the ActionFooter is <Code>position=&quot;sticky&quot;</Code>.</> },
    { rule: "pattern/review-red-reject", check: "lint", text: <>Don&apos;t make Reject a red Button in the footer: it is outline there; only the Modal&apos;s confirm Button is <Code>destructive-confirm</Code>.</> },
    { rule: "pattern/review-count-not-live", check: "lint", text: <>Don&apos;t update the reviewed count silently: it is <Code>role=&quot;status&quot;</Code>, so the change is announced.</> },
  ],
  dos: [
    "Order the page as the officer works: what changed, the case, the documents, the decision log, then the decision.",
    "Name documents as they were uploaded and say who sent them and when, in the Drawer's description.",
    "Say in the decision Modal what happens next for the member (an SMS, the first payment date).",
    "Keep the footer's actions to Request changes and Approve; Reject sits in the Modal of Request changes or in a menu when the product needs it.",
    "After the decision, show the new status in the header and the entry in the decision log.",
  ],
  extra: [
    {
      id: "drawer-or-modal",
      title: "Drawer or modal",
      body: (
        <>
          <P>The two overlays have one job each on this page, and never open on top of each other.</P>
          <DocTable
            caption="Drawer or modal on a review page"
            columns={[{ label: "Overlay", width: "18%" }, { label: "Job" }, { label: "Footer", width: "32%" }]}
            rows={[
              { key: "drawer", cells: ["Drawer (lg)", "Review one document: the DocumentViewer and a RadioGroup (Accept, Ask for a new copy); the case stays in view beside it.", "Cancel, Save review."] },
              { key: "modal", cells: ["Modal (md)", "The final decision on the case, opened from the page's sticky footer once the documents are reviewed: Approve, Reject or Request changes, with a note or a reason.", "Cancel, then the decision's verb (Approve claim)."] },
            ]}
          />
        </>
      ),
    },
  ],
  anatomy: [
    { part: "PageHeader (record header)", what: "The way back to the queue, the case icon, the case name, one status Badge with its icon, the case number and the member as meta." },
    { part: "Alert (info)", what: "Who prepared the case and when, and what to do. The maker-checker context." },
    { part: "SectionNav (vertical rail)", what: "What changed, Case summary, Documents (count still to review), Decision log." },
    { part: "What changed", what: "A Table of the maker's changes: field, before, after." },
    { part: "Case summary", what: "A DescriptionList, read-only." },
    { part: "Documents", what: "DocumentItems with status to-review, reviewed or rejected (with its note); Review opens the Drawer." },
    { part: "Drawer (one document)", what: "DrawerHeader with the file name and who sent it, DocumentViewer, RadioGroup, Cancel and Save review." },
    { part: "Decision log", what: "A Timeline of every step and decision, newest first." },
    { part: "ActionFooter (sticky)", what: "start: the reviewed count (role status). Request changes (outline), Approve (primary, work-gated)." },
    { part: "Modal (the decision)", what: "The question with the case number, what happens next, a note (or a reason when rejecting), Cancel and the verb." },
  ],
  states: [
    { state: "Loading", what: "A Skeleton of the header and the first section; the footer's Buttons wait for the case.", example: { id: "state-loading", title: "Loading", code: src("states", "ReviewLoading"), render: <ExampleWidth id="state-loading" width="wide"><ReviewLoading /></ExampleWidth> } },
    { state: "Empty", what: "No documents yet: an EmptyState with NoDocumentsIllustration and Request documents; Approve stays disabled with the reason.", example: { id: "state-empty", title: "No documents yet", code: src("states", "ReviewNoDocuments"), render: <ExampleWidth id="state-empty" width="form"><ReviewNoDocuments /></ExampleWidth> } },
    { state: "No results", what: "Not on this page: a review has no search. An empty queue after the last decision is the List page's empty state." },
    { state: "Error", what: "The decision did not save: the Modal stays open with an Alert error (assertive) and the note kept.", example: { id: "state-error", title: "The decision did not save", code: src("states", "ReviewSaveFailed"), render: <ExampleWidth id="state-error" width="form"><ReviewSaveFailed /></ExampleWidth> } },
    { state: "Permission denied", what: "The maker's own case: an Alert says another officer must approve it, and the footer offers only the way back.", example: { id: "state-own-case", title: "The maker's own case", code: src("states", "ReviewOwnCase"), render: <ExampleWidth id="state-own-case" width="form"><ReviewOwnCase /></ExampleWidth> } },
    { state: "Locked", what: "Another officer has the case open: an Alert warning with who and since when; the page is read-only until they close it.", example: { id: "state-locked", title: "Open by someone else", code: src("states", "ReviewLocked"), render: <ExampleWidth id="state-locked" width="form"><ReviewLocked /></ExampleWidth> } },
    { state: "Waiting", what: "The maker's view after sending: an EmptyState with AwaitingReviewIllustration saying who decides and how they will hear.", example: { id: "state-waiting", title: "Waiting for approval", code: src("states", "ReviewWaiting"), render: <ExampleWidth id="state-waiting" width="form"><ReviewWaiting /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "The SectionNav is a sticky rail beside the sections; the Drawer opens at size lg beside the case." },
    { width: "640 to 1023", what: "The SectionNav becomes a row above the sections; the Drawer covers most of the screen; the footer stays sticky." },
    { width: "Below 640", what: "The footer stacks its Buttons full width, the main one on top, with the count above them; the Drawer is a bottom sheet; the Modal fills the width." },
  ],
  writing: [
    "The count says the work left in words: \"2 of 3 documents reviewed\".",
    "The decision Modal asks with the verb and the case: \"Approve claim OH-2026-0412?\"; its button repeats the verb: \"Approve claim\".",
    "Decision log entries are past tense with the person: \"Approved by Mugisha Patrick\".",
    "Reasons for a rejection are the member's words, not codes: \"The page is not readable\".",
    "Kinyarwanda and French Buttons run longer: the footer wraps and stacks; never shorten a verb to fit.",
  ],
  a11y: [
    "The reviewed count is a status region; the disabled Approve points to it with aria-describedby, so its reason is read.",
    "The Drawer and the Modal trap focus and return it to the Button that opened them.",
    "Each document's Review Button is named for its file.",
    "The decision Modal opens on its first field; the error Alert is assertive.",
    "Status in the header and in the documents is a word with an icon, never colour alone.",
  ],
  prompts: [
    { prompt: "page to approve an invalidity case", build: "Review and decide: record header, SectionNav, case summary, documents in Drawers, sticky footer with work-gated Approve, decision Modal." },
    { prompt: "maker-checker review", build: "The same with What changed first and the Timeline decision log; the maker's own case shows who must decide." },
    { prompt: "review each uploaded document", build: "Documents section with DocumentItems; each opens a Drawer with the DocumentViewer and Accept or Ask for a new copy." },
    { prompt: "approve or reject a benefit claim", build: "Review and decide; Reject asks for a reason in the Modal (destructive-confirm)." },
    { prompt: "check an occupational injury claim", build: "Review and decide with the accident report, medical certificate and payslips as documents." },
    { prompt: "second approval for a payment", build: "Maker-checker review with the payment's changes in What changed and the decision log." },
  ],
};

export default function ReviewAndDecidePage() {
  return <PatternDocPage pattern={pattern} />;
}
