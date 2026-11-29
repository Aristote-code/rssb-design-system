import type { Metadata } from "next";
import { DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code, P } from "@/components/docs/Typography";
import { Phone, Screen } from "../_patterns/shell";
import { NoEmployeesYet } from "./_examples/employer";
import { NoClaimsYet } from "./_examples/phone";
import { EmptyError, EmptyLoading, EmptyNoAccess, EmptyNoResults, EmptyOffline, EmptyWaiting } from "./_examples/states";

export const metadata: Metadata = { title: "First run and empty" };

const ID = "first-run";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "First run and empty",
  purpose: "A page with nothing on it yet (a new employer with no employees, a member with no claims) and the other reasons a page can be empty.",
  layout: { code: "L8", name: "First run or empty", anchor: "l8-first-run" },
  examples: [
    {
      id: "employer",
      title: "Employer: no employees yet at 1280",
      notes: [
        "The PageHeader stays, so the person knows where they are. One EmptyState, centred, with the drawing for this page: what will appear here and how to start. Two ways to start: the main one primary and last, the other secondary.",
      ],
      code: src("employer"),
      render: (
        <ExampleWidth id="employer" width="full">
          <Screen id="first-run-desktop" variant="employer" current="employees">
            <NoEmployeesYet />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "member-phone",
      title: "Member: no claims yet at 390",
      notes: ["On a phone the Button takes the full width; below 640 the drawing gives way to the icon holder, so give the EmptyState its icon too."],
      code: src("phone"),
      render: (
        <ExampleWidth id="member-phone" width="form">
          <Phone id="first-run-phone" variant="member" current="claims">
            <NoClaimsYet />
          </Phone>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/empty-table-headers", check: "render", text: <>Don&apos;t show an empty Table (headers and no rows) or a blank page: show the EmptyState.</> },
    { rule: "pattern/empty-no-illustration", check: "lint", text: <>Don&apos;t leave out <Code>media</Code> when the RSSB set has a drawing for the scenario (claims, employees, statements, documents, payments, results, errors, no access, offline, waiting).</> },
    { rule: "pattern/empty-two-primaries", check: "lint", text: <>Don&apos;t give an empty state more than one primary Button, or more than two Buttons: one primary, one secondary before it.</> },
    { rule: "pattern/empty-blame", check: "review", text: <>Don&apos;t blame or use system words (&quot;You have not added anything&quot;, &quot;No data&quot;, &quot;Oops&quot;): say what will appear here and how to start.</> },
    { rule: "pattern/empty-dead-end", check: "review", text: <>Don&apos;t leave a person who can start with no way to start: the first action is in the EmptyState.</> },
    { rule: "pattern/empty-wrong-variant", check: "lint", text: <>Don&apos;t use the nothing-yet state for a search that matched nothing, or for a failed load: <Code>variant</Code> no-results or error, with their own words.</> },
    { rule: "pattern/empty-hand-built", check: "lint", text: <>Don&apos;t build the empty state from a centred div, an image, a heading and a Button: use EmptyState.</> },
    { rule: "pattern/empty-shown-while-loading", check: "render", text: <>Don&apos;t flash the empty state while data is on its way: a Skeleton first, the EmptyState only when the answer is empty.</> },
    { rule: "pattern/empty-lost-context", check: "render", text: <>Don&apos;t hide the PageHeader, tabs, search or filters when the page is empty: they stay above the EmptyState.</> },
    { rule: "pattern/empty-tour", check: "review", text: <>Don&apos;t greet a first visit with a tour, a carousel or a Modal: the empty state is the welcome.</> },
    { rule: "pattern/empty-illustration-named", check: "render", text: <>Don&apos;t give the drawing alt text or make it the message: it is decorative (hidden from screen readers); the title and description carry the meaning.</> },
  ],
  dos: [
    "Keep the page's PageHeader, with the same title as the navigation item.",
    "Use the drawing for the scenario from the RSSB illustration set, and an icon for phones.",
    "Title: what is not here yet (\"No employees yet\"). Description: what will appear and how to start, in one or two sentences.",
    "Offer the first action when the person can start; offer none when they cannot (waiting, no access).",
    "Pick the variant by what happened: nothing yet, no results, or could not load.",
  ],
  extra: [
    {
      id: "which-empty",
      title: "Which empty state",
      body: (
        <>
          <P>A page is empty for one of these reasons. Each has its own words, drawing and action.</P>
          <DocTable
            caption="Which empty state"
            columns={[{ label: "Reason", width: "18%" }, { label: "variant", width: "14%" }, { label: "Drawing", width: "24%" }, { label: "Action" }]}
            rows={[
              { key: "nothing", cells: ["Nothing yet", "empty", "The page's own (NoEmployeesIllustration, NoClaimsIllustration…)", "The first action, primary."] },
              { key: "results", cells: ["No results", "no-results", "NoResultsIllustration", "Clear the search or filters, secondary."] },
              { key: "error", cells: ["Could not load", "error", "CouldNotLoadIllustration", "Try again, secondary."] },
              { key: "offline", cells: ["Offline", "error", "OfflineIllustration", "Try again, secondary."] },
              { key: "access", cells: ["No access", "empty", "NoAccessIllustration", "None: say who can help."] },
              { key: "waiting", cells: ["Waiting on RSSB", "empty", "AwaitingReviewIllustration", "None: say when it changes."] },
            ]}
          />
        </>
      ),
    },
  ],
  anatomy: [
    { part: "PageHeader", what: "The page's title as the h1 and its sentence. No actions: the EmptyState holds the first one." },
    { part: "Tabs, search, filters (when the page has them)", what: "Stay in place above the EmptyState." },
    { part: "EmptyState (size md)", what: "media (the drawing) and icon, title, description, actions: one primary, an optional secondary before it." },
  ],
  states: [
    { state: "Loading", what: "A Skeleton, never the empty state while data is on its way.", example: { id: "state-loading", title: "Loading", code: src("states", "EmptyLoading"), render: <ExampleWidth id="state-loading" width="form"><EmptyLoading /></ExampleWidth> } },
    { state: "Empty", what: "Nothing yet: the examples above, with the page's drawing and the first action." },
    { state: "No results", what: "variant no-results: what was searched, how to widen it, Clear.", example: { id: "state-no-results", title: "No results", code: src("states", "EmptyNoResults"), render: <ExampleWidth id="state-no-results" width="form"><EmptyNoResults /></ExampleWidth> } },
    { state: "Error", what: "variant error: the data is safe, Try again.", example: { id: "state-error", title: "Could not load", code: src("states", "EmptyError"), render: <ExampleWidth id="state-error" width="form"><EmptyError /></ExampleWidth> } },
    { state: "Offline", what: "variant error with OfflineIllustration: what comes back when the phone is online.", example: { id: "state-offline", title: "Offline", code: src("states", "EmptyOffline"), render: <ExampleWidth id="state-offline" width="form"><EmptyOffline /></ExampleWidth> } },
    { state: "Permission denied", what: "NoAccessIllustration, who can help, no action. A whole page they may not open is the forbidden error page.", example: { id: "state-no-access", title: "No access", code: src("states", "EmptyNoAccess"), render: <ExampleWidth id="state-no-access" width="form"><EmptyNoAccess /></ExampleWidth> } },
    { state: "Waiting", what: "AwaitingReviewIllustration: what RSSB is doing and when it changes, no action.", example: { id: "state-waiting", title: "Waiting on RSSB", code: src("states", "EmptyWaiting"), render: <ExampleWidth id="state-waiting" width="form"><EmptyWaiting /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 640", what: "The drawing (160 by 120) over the title; Buttons side by side, centred." },
    { width: "Below 640", what: "The icon holder takes the drawing's place; the Buttons stack full width, the main one on top." },
  ],
  writing: [
    "Title: what is not here, sentence case, no full stop: \"No claims yet\". Never \"No data\" or \"Nothing to see here\".",
    "Description: what will appear and how to start: \"When you claim a medical refund, you can follow it here.\"",
    "Actions are verbs with the thing: \"Add employee\", \"Make a claim\".",
    "No results names the search: \"No employees match “Mukamana”\".",
    "Kinyarwanda and French run longer: the description wraps inside the measure; never truncate.",
  ],
  a11y: [
    "The drawing is decorative (aria-hidden); the title is a heading at the next level under the PageHeader.",
    "After a search with no results, a status region announces the title; focus stays in the search.",
    "When Try again works, focus moves to the region's heading.",
    "Buttons below 640 are full width, so the targets are large.",
  ],
  prompts: [
    { prompt: "first time here / nothing yet", build: "First run: the page's PageHeader and an EmptyState with its drawing and the first action." },
    { prompt: "new employer with no employees", build: "Employees page with NoEmployeesIllustration, Add employee (primary) and Upload a list (secondary)." },
    { prompt: "member with no claims", build: "Claims page with NoClaimsIllustration and Make a claim." },
    { prompt: "empty statements page", build: "Statements page with NoStatementsIllustration; no action when statements come on their own." },
    { prompt: "search returned nothing", build: "The no-results variant under the kept search, with Clear search." },
    { prompt: "registration is pending", build: "The waiting state with AwaitingReviewIllustration and when the person will hear." },
  ],
};

export default function FirstRunPage() {
  return <PatternDocPage pattern={pattern} />;
}
