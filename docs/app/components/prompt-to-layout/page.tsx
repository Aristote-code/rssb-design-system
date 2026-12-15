import type { Metadata } from "next";
import { Callout } from "@/components/docs/Callout";
import { DocTable } from "@/components/docs/DocTable";
import { DocPage } from "@/components/docs/DocPage";
import type { TocItem } from "@/components/docs/OnThisPage";
import { Code, H2, H3, P, PageHeader } from "@/components/docs/Typography";

export const metadata: Metadata = { title: "Prompt to layout guide" };

/* Layout anchors on Page layouts, by code. */
const LAYOUT: Record<string, { anchor: string; name: string }> = {
  L1: { anchor: "l1-app-shell", name: "App shell" },
  L2: { anchor: "l2-list", name: "List or queue" },
  L3: { anchor: "l3-record", name: "Record detail" },
  L4: { anchor: "l4-review", name: "Review and decide" },
  L5: { anchor: "l5-form", name: "Form or wizard" },
  L6: { anchor: "l6-dashboard", name: "Dashboard" },
  L7: { anchor: "l7-settings", name: "Settings" },
  L8: { anchor: "l8-first-run", name: "First run or empty" },
  L9: { anchor: "l9-auth", name: "Auth" },
  L10: { anchor: "l10-error", name: "Error" },
  L11: { anchor: "l11-print", name: "Print" },
  L12: { anchor: "l12-confirmation", name: "Confirmation" },
};

/* Pattern pages by id. */
const PATTERN: Record<string, string> = {
  "list-page": "List page",
  "master-detail": "Master-detail queue",
  statements: "Statements and reports",
  "record-detail": "Record detail",
  "support-record": "Support record",
  "review-and-decide": "Review and decide",
  reconciliation: "Reconciliation",
  "form-wizard": "Form wizard",
  "long-form": "Long form",
  "task-list-hub": "Task list hub",
  "single-task": "Single-task flow",
  "appointment-booking": "Appointment booking",
  "payment-flow": "Payment flow",
  "monthly-declaration": "Monthly declaration",
  lookup: "Lookup and confirm",
  dashboard: "Dashboard",
  settings: "Settings",
  "first-run": "First run and empty",
  "auth-layout": "Sign-in pages",
  "error-page": "Error pages",
  "print-document": "Print layout",
  confirmation: "Confirmation",
};

type Intent = { prompt: string; layout: keyof typeof LAYOUT; pattern: keyof typeof PATTERN; parts: string };

const PRODUCTS: { id: string; title: string; intents: Intent[] }[] = [
  {
    id: "pensions",
    title: "Pensions (old age, invalidity, survivors)",
    intents: [
      { prompt: "build the pension applications queue", layout: "L2", pattern: "list-page", parts: "PageHeader, StatCard tiles, TableToolbar, FilterMenu, Table, Badge, Pagination" },
      { prompt: "work through pension applications one by one", layout: "L2", pattern: "master-detail", parts: "MasterDetail, Table, Drawer below 1024, ActionFooter" },
      { prompt: "apply for old age pension", layout: "L5", pattern: "form-wizard", parts: "FormWizard, Stepper, IdNumberInput, review step with Cards, Confirmation" },
      { prompt: "apply on behalf of a member", layout: "L5", pattern: "form-wizard", parts: "Lookup as the first step, FormWizard, ActionFooter" },
      { prompt: "approve a pension application", layout: "L4", pattern: "review-and-decide", parts: "PageHeader, SectionNav, DescriptionList, DocumentItem, Drawer, ActionFooter, Modal" },
      { prompt: "show the pension calculation", layout: "L3", pattern: "record-detail", parts: "PageHeader, SummaryTotal highlight, DescriptionList, Table of periods" },
      { prompt: "track my pension application", layout: "L3", pattern: "record-detail", parts: "PageHeader with Badge, Timeline, DescriptionList, DocumentItem" },
      { prompt: "life certificate for pensioners", layout: "L5", pattern: "single-task", parts: "Alert, PhotoCapture, Checkbox, ActionFooter, Confirmation" },
      { prompt: "print a pension certificate", layout: "L11", pattern: "print-document", parts: "PrintDocument, QrCode, PrintButton" },
      { prompt: "schedule a medical board appointment", layout: "L5", pattern: "appointment-booking", parts: "PageHeader, Select (where), SlotPicker, Textarea, ActionFooter, Confirmation" },
      { prompt: "invalidity assessment form", layout: "L5", pattern: "long-form", parts: "SectionNav, FormSection, Textarea, ActionFooter with autosave status" },
      { prompt: "stop a benefit", layout: "L4", pattern: "review-and-decide", parts: "Decision Modal with a reason (Select and Textarea), destructive-confirm, Timeline" },
      { prompt: "survivors claim the same dependants", layout: "L4", pattern: "reconciliation", parts: "Table (one column per applicant and the civil register), Badge, ActionFooter" },
      { prompt: "deceased member's file", layout: "L3", pattern: "record-detail", parts: "PageHeader, Alert warning, Tabs, DescriptionList" },
    ],
  },
  {
    id: "occupational-hazards",
    title: "Occupational hazards",
    intents: [
      { prompt: "report a workplace injury", layout: "L5", pattern: "form-wizard", parts: "FormWizard, DatePicker, TimeInput, Textarea, FileUpload" },
      { prompt: "investigation form for an injury", layout: "L5", pattern: "long-form", parts: "SectionNav, FormSection, Textarea, ActionFooter sticky with autosave status" },
      { prompt: "check an occupational injury claim", layout: "L4", pattern: "review-and-decide", parts: "What changed Table, DocumentItem in Drawers, Timeline decision log, decision Modal" },
      { prompt: "book an inspector visit to an employer", layout: "L5", pattern: "appointment-booking", parts: "SlotPicker with min and max, ActionFooter, Confirmation" },
      { prompt: "injury claims waiting for me", layout: "L2", pattern: "list-page", parts: "TableToolbar, FilterMenu, Table, Badge, Pagination" },
    ],
  },
  {
    id: "medical",
    title: "Medical scheme and CBHI",
    intents: [
      { prompt: "check a patient's CBHI cover", layout: "L1", pattern: "lookup", parts: "Lookup, LookupResult, DescriptionList, Button Confirm visit" },
      { prompt: "submit a health facility claim", layout: "L5", pattern: "form-wizard", parts: "FormWizard, Table of lines, AmountInput, SummaryTotal" },
      { prompt: "health facility claims list", layout: "L2", pattern: "list-page", parts: "TableToolbar, SearchField, FilterMenu, Table, Badge, Pagination, EmptyState" },
      { prompt: "returned claims to fix", layout: "L2", pattern: "list-page", parts: "Table filtered to Returned, Badge, the claim link opening its Record detail with Fix" },
      { prompt: "medical claims paid report", layout: "L2", pattern: "statements", parts: "SegmentedControl period, Card with Chart, Table with TableToolbar, Export, Print" },
    ],
  },
  {
    id: "maternity",
    title: "Maternity leave",
    intents: [
      { prompt: "request maternity leave", layout: "L5", pattern: "form-wizard", parts: "FormWizard, DatePicker, FileUpload, review step" },
      { prompt: "maternity claim status", layout: "L3", pattern: "record-detail", parts: "PageHeader with Badge, Alert for what to do, Timeline, DocumentItem" },
    ],
  },
  {
    id: "ejo-heza",
    title: "Ejo Heza",
    intents: [
      { prompt: "Ejo Heza balance home", layout: "L6", pattern: "dashboard", parts: "PageHeader, task Card, StatCards (at most four), ListRowCard" },
      { prompt: "save in Ejo Heza / top up", layout: "L5", pattern: "payment-flow", parts: "AmountInput, PhoneInput, SummaryTotal, waiting Modal, Confirmation" },
      { prompt: "join Ejo Heza", layout: "L5", pattern: "task-list-hub", parts: "TaskList with its summary, TaskListItem, translated status words" },
      { prompt: "Ejo Heza statement", layout: "L2", pattern: "statements", parts: "SegmentedControl year, DescriptionList totals, Table stacked, download Button" },
      { prompt: "choose who inherits my savings", layout: "L5", pattern: "form-wizard", parts: "Fieldset, Input, DatePicker, PhoneInput, ActionFooter" },
    ],
  },
  {
    id: "employers",
    title: "Employers: registration, declarations, payments",
    intents: [
      { prompt: "register an employer", layout: "L5", pattern: "task-list-hub", parts: "TaskListSummary, TaskList per group, help Card" },
      { prompt: "employer dashboard", layout: "L6", pattern: "dashboard", parts: "Alert (due), Grid of StatCards, Card with Chart, Table with View all" },
      { prompt: "employer monthly declaration", layout: "L5", pattern: "monthly-declaration", parts: "FormWizard, FileUpload, ErrorSummary, Table of rows, SummaryTotal, Modal, Confirmation" },
      { prompt: "upload payroll CSV with errors", layout: "L5", pattern: "monthly-declaration", parts: "ProgressBar, ErrorSummary, Table of rows that failed, Upload corrected file" },
      { prompt: "register employees in bulk", layout: "L5", pattern: "monthly-declaration", parts: "FileUpload, ErrorSummary, Table preview, Confirmation" },
      { prompt: "employees list", layout: "L2", pattern: "list-page", parts: "TableToolbar, SearchField, Table, Pagination, EmptyState NoEmployees" },
      { prompt: "pay contributions or a penalty", layout: "L5", pattern: "payment-flow", parts: "SummaryTotal, CardSelectable methods, PhoneInput, waiting Modal, Confirmation" },
      { prompt: "contribution history", layout: "L2", pattern: "statements", parts: "SegmentedControl period, Table with total, Export" },
      { prompt: "receipt after paying", layout: "L12", pattern: "confirmation", parts: "Confirmation with the amount, reference, Download receipt" },
      { prompt: "a new employer with no employees", layout: "L8", pattern: "first-run", parts: "EmptyState with NoEmployeesIllustration, one primary Button" },
      { prompt: "employer contacts and users", layout: "L7", pattern: "settings", parts: "Tabs, FormSection, ListRowCard, Modal to add a user" },
    ],
  },
  {
    id: "members",
    title: "Member self-service",
    intents: [
      { prompt: "member dashboard", layout: "L6", pattern: "dashboard", parts: "PageHeader, task Card with the primary, two StatCards, ListRowCard, BottomNavigation on phones" },
      { prompt: "show my claims", layout: "L2", pattern: "list-page", parts: "ListRowCard (short list) or Table, Badge, EmptyState NoClaims" },
      { prompt: "claim details with timeline", layout: "L3", pattern: "record-detail", parts: "PageHeader with Badge, Timeline, DescriptionList, DocumentItem" },
      { prompt: "download my statement", layout: "L2", pattern: "statements", parts: "SegmentedControl year, totals, Table stacked, Download (PDF)" },
      { prompt: "manage bank accounts", layout: "L7", pattern: "settings", parts: "ListRowCard per account, Modal to add, Badge for the main one" },
      { prompt: "consent and notification settings", layout: "L7", pattern: "settings", parts: "Tabs, FormSection, SwitchGroup (switch first, label after)" },
      { prompt: "add a dependant", layout: "L5", pattern: "form-wizard", parts: "Short form or Drawer: Fieldset, IdNumberInput, DatePicker, ActionFooter" },
      { prompt: "change my phone number", layout: "L5", pattern: "single-task", parts: "PhoneInput, OtpInput, one primary Button, Confirmation" },
    ],
  },
  {
    id: "back-office",
    title: "Back office",
    intents: [
      { prompt: "staff dashboard / work overview", layout: "L6", pattern: "dashboard", parts: "StatCard banner, up to six StatCards with trend, ListRowCard shortcuts, one Chart" },
      { prompt: "maker-checker review", layout: "L4", pattern: "review-and-decide", parts: "What changed Table, DescriptionList, Timeline decision log, work-gated Approve" },
      { prompt: "review each uploaded document", layout: "L4", pattern: "review-and-decide", parts: "DocumentItem, Drawer with DocumentViewer and RadioGroup, reviewed count" },
      { prompt: "assign cases to officers", layout: "L2", pattern: "list-page", parts: "Table with row selection, Assign in the Selection bar, Modal with SearchField and CardSelectable" },
      { prompt: "resolve duplicate members", layout: "L4", pattern: "reconciliation", parts: "Comparison Table, Badge Same or Differs, CardSelectable, Modal" },
      { prompt: "unassigned and overdue cases", layout: "L2", pattern: "list-page", parts: "StatCard tiles, FilterMenu, Table, Badge, Pagination" },
    ],
  },
  {
    id: "support",
    title: "Support and call centre",
    intents: [
      { prompt: "call-centre case with notes", layout: "L3", pattern: "support-record", parts: "Lookup, PageHeader, Tabs, CommentThread beside the record" },
      { prompt: "find a member", layout: "L3", pattern: "support-record", parts: "Lookup (ID, RSSB number or phone), LookupResult, record header" },
      { prompt: "log a phone call", layout: "L3", pattern: "support-record", parts: "CommentThread with Internal, newest first" },
    ],
  },
  {
    id: "reports",
    title: "Reports",
    intents: [
      { prompt: "report page with filters and export", layout: "L2", pattern: "statements", parts: "PageHeader period, Card with Chart, Table with TableToolbar, Export menu, Print" },
      { prompt: "monthly analytics for managers", layout: "L2", pattern: "statements", parts: "SegmentedControl, Chart with summary, Table with TableFooter total" },
    ],
  },
  {
    id: "access",
    title: "Access, errors and endings",
    intents: [
      { prompt: "sign in / forgot password / verify code", layout: "L9", pattern: "auth-layout", parts: "AuthLayout, Field, OtpInput, PasswordStrength" },
      { prompt: "404 / not allowed / system down", layout: "L10", pattern: "error-page", parts: "ErrorPage with its illustration and one way on" },
      { prompt: "first time here / nothing yet", layout: "L8", pattern: "first-run", parts: "EmptyState with illustration, one primary Button" },
      { prompt: "confirmation after submitting", layout: "L12", pattern: "confirmation", parts: "Confirmation with reference and Copy, next steps, one Button" },
    ],
  },
];

const COUNT = PRODUCTS.reduce((n, p) => n + p.intents.length, 0);

/* Vague requests, rewritten into the form an agent builds from. */
const REWRITES: { asked: string; layout: string; build: React.ReactNode }[] = [
  {
    asked: "make a nice dashboard for employers",
    layout: "L6 Dashboard, employer variant",
    build: (
      <>
        Dashboard pattern: PageHeader &quot;Dashboard&quot; with one sentence; one Alert warning for the declaration due, its action a link Button; a Grid of three StatCards (Employees declared,
        Contributions due (RWF) with Pay now, Last payment), never more than four; a Card with the contributions Chart (title and summary; CardTitle <Code>size=&quot;lg&quot;</Code> beside the
        Table); the Recent declarations Table with View all. One primary at most. No greeting banner, no carousel.
      </>
    ),
  },
  {
    asked: "an admin page to manage claims",
    layout: "L2 List or queue, staff",
    build: (
      <>
        List page pattern: PageHeader with the count; StatCard tiles for what is waiting; the Table with its TableToolbar (title, SearchField sm, two to four FilterMenus); a Selection bar with Assign for ticked rows; Badge
        status with its icon; Pagination; EmptyState and no-results states. A claim opens its Record detail; deciding is Review and decide.
      </>
    ),
  },
  {
    asked: "let members update their info",
    layout: "L7 Settings, member",
    build: (
      <>
        Settings pattern: Tabs (Contact details, Messages, Consents); contact details are fields that end with Save changes; messages are a SwitchGroup that saves at once. A new bank account
        or ID is not a setting: it is a Form or wizard with a document check, opened from Settings.
      </>
    ),
  },
  {
    asked: "something to approve payments",
    layout: "L4 Review and decide, maker-checker",
    build: (
      <>
        Review and decide pattern: the payment&apos;s header and status; what the maker changed first; the documents in Drawers; the Timeline decision log; the sticky footer with Request
        changes and a work-gated Approve with its reason beside it; the decision in a Modal.
      </>
    ),
  },
  {
    asked: "a screen to upload stuff",
    layout: "Ask what is uploaded, then L5",
    build: (
      <>
        A payroll or employee file: Monthly declaration. Documents for a claim: a FileUpload step of the Form wizard, or one task of a Task list hub. A photo of a face or an ID card:
        PhotoCapture in a Single-task flow. Never a page with a bare upload box.
      </>
    ),
  },
];

export default function PromptToLayoutPage() {
  const toc: TocItem[] = [
    { id: "procedure", title: "The resolution procedure", level: 2 },
    { id: "rewrite", title: "Rewrite a vague prompt", level: 2 },
    { id: "catalogue", title: "Intent catalogue", level: 2 },
    ...PRODUCTS.map((p) => ({ id: p.id, title: p.title, level: 3 as const })),
  ];
  return (
    <DocPage href="/components/prompt-to-layout" toc={toc}>
      <PageHeader
        eyebrow="Patterns"
        title="Prompt to layout guide"
        lead={`Every request for an RSSB screen maps to one layout and one pattern. Find the closest of ${COUNT} intents below, then build only from the components it lists.`}
      />

      <H2 id="procedure">The resolution procedure</H2>
      <P>An agent, or a person, follows these steps for every screen it is asked for. The order matters.</P>
      <ol className="prose-ul" style={{ listStyle: "decimal" }} data-procedure="">
        <li>
          <strong>Find the closest intent</strong> in the catalogue below: match what the person does on the screen (find, read, decide, enter, pay, book), not the words of the request.
        </li>
        <li>
          <strong>Take its layout and its pattern.</strong> Read the pattern&apos;s page: its Don&apos;ts first, then its anatomy and states.
        </li>
        <li>
          <strong>Build only from the components it lists,</strong> in the pattern&apos;s order, each by its own spec. No other components, no hand-built look-alikes.
        </li>
        <li>
          <strong>If nothing fits,</strong> take the closest intent anyway and put an <Code>RSSB-GAP</Code> marker where the screen needs more. Never a new layout.
        </li>
        <li>
          <strong>Run the checker</strong> on the screen and fix every finding (see{" "}
          <a href="/components/rule-enforcement" className="prose-a">
            How rules are enforced
          </a>
          ).
        </li>
      </ol>
      <Callout title="One request, one screen">
        A request that describes several screens (&quot;a claims system&quot;) is split first: one intent per screen, each resolved on its own. A screen never takes parts of two patterns.
      </Callout>

      <H2 id="rewrite">Rewrite a vague prompt</H2>
      <P>Before building, restate the request as: layout, pattern, the parts in order. These are the rewrites for requests that come up often.</P>
      <DocTable
        caption="Vague prompts, rewritten"
        columns={[{ label: "Asked", width: "22%" }, { label: "Layout", width: "20%" }, { label: "What to build" }]}
        rows={REWRITES.map((r) => ({ key: r.asked, cells: [<span key="a" data-prompt="">{`"${r.asked}"`}</span>, r.layout, r.build] }))}
      />

      <H2 id="catalogue">Intent catalogue</H2>
      <P>{COUNT} intents across every RSSB product, grouped by product. The layout links to Page layouts, the pattern to its page.</P>
      {PRODUCTS.map((p) => (
        <section key={p.id} aria-labelledby={p.id}>
          <H3 id={p.id}>{p.title}</H3>
          <DocTable
            caption={`Intents: ${p.title}`}
            columns={[{ label: "Prompt", width: "28%" }, { label: "Layout", width: "16%" }, { label: "Pattern", width: "18%" }, { label: "Key components" }]}
            rows={p.intents.map((i) => ({
              key: i.prompt,
              cells: [
                <span key="p" data-intent={i.pattern} data-layout={i.layout}>{`"${i.prompt}"`}</span>,
                <a key="l" href={`/components/page-layouts#${LAYOUT[i.layout].anchor}`} className="prose-a">{`${i.layout} ${LAYOUT[i.layout].name}`}</a>,
                <a key="t" href={`/components/${i.pattern}`} className="prose-a">
                  {PATTERN[i.pattern]}
                </a>,
                i.parts,
              ],
            }))}
          />
        </section>
      ))}
    </DocPage>
  );
}
