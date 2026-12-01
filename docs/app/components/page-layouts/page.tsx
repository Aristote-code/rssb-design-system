import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Callout } from "@/components/docs/Callout";
import { ComponentPreview } from "@/components/docs/ComponentPreview";
import { DocPage } from "@/components/docs/DocPage";
import { DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import type { TocItem } from "@/components/docs/OnThisPage";
import { Code, H2, H3, P, PageHeader } from "@/components/docs/Typography";
import { AppShellLayout } from "./_layouts/l1-app-shell";
import { ListLayout } from "./_layouts/l2-list";
import { RecordLayout } from "./_layouts/l3-record";
import { ReviewLayout } from "./_layouts/l4-review";
import { FormLayout } from "./_layouts/l5-form";
import { DashboardLayout } from "./_layouts/l6-dashboard";
import { SettingsLayout } from "./_layouts/l7-settings";
import { FirstRunLayout } from "./_layouts/l8-first-run";
import { AuthPageLayout } from "./_layouts/l9-auth";
import { ErrorLayout } from "./_layouts/l10-error";
import { PrintLayout } from "./_layouts/l11-print";
import { ConfirmationLayout } from "./_layouts/l12-confirmation";
import { Thumb } from "./Thumb";

export const metadata: Metadata = { title: "Page layouts" };

const LAYOUTS_DIR = path.join(process.cwd(), "app", "components", "page-layouts", "_layouts");
const source = (file: string) => readFileSync(path.join(LAYOUTS_DIR, `${file}.tsx`), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").replace(/@\/registry\/illustrations/g, "@/components/illustrations").trimEnd();

type Layout = {
  id: string;
  code: string;
  name: string;
  file: string;
  picture: ReactNode;
  use: string;
  examples: string;
  donts: ReactNode[];
  parts: string[];
  breakpoints: string;
};

const LAYOUTS: Layout[] = [
  {
    id: "l1-app-shell",
    code: "L1",
    name: "App shell",
    file: "l1-app-shell",
    picture: <AppShellLayout />,
    use: "The frame of every signed-in and public screen. Every other layout sits in its main region.",
    examples: "Every product: claims desk, employer portal, member app, statement check.",
    donts: [
      "Don't hand-write the frame (a flex row, a sticky panel, your own main): use the AppShell.",
      "Don't put a second navigation, a hamburger of your own or a page action (Pay, Submit, Export) in the Top bar.",
      "Don't give the Top bar a title when the page has a PageHeader: one h1 per page.",
      "Don't give members a drawer and a bottom bar at once: variant=\"member\" has the Bottom navigation only.",
    ],
    parts: ["AppShell", "SideNavigation", "TopBar", "BottomNavigation (member)", "SkipLink"],
    breakpoints: "From 1024 the window is one canvas (bg-canvas): the Side navigation sits on it full height, flush to the start edge, the Top bar is a strip on it with the breadcrumb at its start, and the page is a white radius-xl panel set into it. Below 1024: staff and employer get the drawer behind the Menu button, members the Bottom navigation.",
  },
  {
    id: "l2-list",
    code: "L2",
    name: "List or queue",
    file: "l2-list",
    picture: <ListLayout />,
    use: "Many records of one kind to find, sort and open: a work queue, claims, contributions, employees.",
    examples: "Claims queue, pension applications, monthly declarations, employee roster.",
    donts: [
      "Don't show a list without its empty state (with illustration) and its pages (Pagination) once it can grow.",
      "Don't put more than one primary Button on the page: the PageHeader's action is it.",
      "Don't mark status by colour alone: a Badge with its word and dot in the Status column.",
      "Don't use cards for records people compare by column: that is a Table. A short list a person manages (up to about ten) is ListRowCards.",
    ],
    parts: ["PageHeader", "Grid of StatCards (tile, optional)", "TableToolbar", "FilterBar", "Table", "Badge (showDot)", "Pagination", "EmptyState"],
    breakpoints: "Figures go from three across to one column below 640; the Table scrolls sideways or stacks its rows (responsive); the toolbar wraps.",
  },
  {
    id: "l3-record",
    code: "L3",
    name: "Record detail",
    file: "l3-record",
    picture: <RecordLayout />,
    use: "Everything about one record: a member, an employer, a claim, a case. Read first, act second.",
    examples: "Member profile, claim with its timeline, employer account, call-centre case.",
    donts: [
      "Don't show more than one status badge in the header: the history of the status is a Timeline.",
      "Don't hand-build label and value pairs: use DescriptionList (dates and amounts through its props).",
      "Don't use the dot on the record's badge: the icon (showIcon) on record pages, the dot in lists.",
      "Don't put a second side navigation in the page: views of the record are Tabs, long sections a SectionNav.",
    ],
    parts: ["PageHeader (back link, avatar or icon, badge, meta)", "Tabs or SectionNav", "Card", "DescriptionList", "Timeline", "DocumentItem"],
    breakpoints: "Header actions wrap under the title below 640; DescriptionList goes to one column; Tabs scroll sideways.",
  },
  {
    id: "l4-review",
    code: "L4",
    name: "Review and decide",
    file: "l4-review",
    picture: <ReviewLayout />,
    use: "An officer checks a case and decides: maker-checker, benefit approval, document review.",
    examples: "Approve an invalidity case, maker-checker review, occupational injury claim.",
    donts: [
      "Don't review documents in a Modal: each document opens in a Drawer, so the case stays in view.",
      "Don't decide in the Drawer: Approve, Reject and Request changes open a Modal from the page.",
      "Don't disable Approve without the reason beside it (\"2 of 3 documents reviewed\"): it is the one work-gated action.",
      "Don't open a Modal on top of a Drawer or a second Drawer.",
    ],
    parts: ["PageHeader (record)", "SectionNav", "DescriptionList", "DocumentItem", "Drawer (one document)", "ActionFooter (sticky)", "Modal (the decision)", "Timeline (the decision log)"],
    breakpoints: "Below 1024 the SectionNav becomes a row above the sections; the footer stays sticky and stacks its buttons below 640, the main action on top.",
  },
  {
    id: "l5-form",
    code: "L5",
    name: "Form or wizard",
    file: "l5-form",
    picture: <FormLayout />,
    use: "Someone enters information: a short form on one page, or a long one in three to six steps.",
    examples: "Apply for a pension, register an employer, report a workplace injury, monthly declaration.",
    donts: [
      "Don't put a long or multi-step form in a Modal: it is a page.",
      "Don't disable Submit or Continue for missing input: validate on press, ErrorSummary on top, each error under its field.",
      "Don't put Save and exit in the footer: it is the FormWizard's saveExit, in its header; the footer holds Back and Continue only.",
      "Don't mark required fields with an asterisk: mark only \"(Optional)\".",
    ],
    parts: ["FormWizard", "Stepper", "FormSection", "fields", "ErrorSummary", "ActionFooter (sticky)", "Card (review step)"],
    breakpoints: "Below 1024 the Stepper moves above the step; below 640 fields go to one column and the footer stacks, the main action on top.",
  },
  {
    id: "l6-dashboard",
    code: "L6",
    name: "Dashboard",
    file: "l6-dashboard",
    picture: <DashboardLayout />,
    use: "The home page: where things stand, the one thing to do now, and the way to the rest.",
    examples: "Member home, employer dashboard, officer work overview, EjoHeza balance.",
    donts: [
      "Don't fill it with figures nobody acts on: at most four StatCards on a member or employer dashboard, at most six on a staff one, each leading somewhere.",
      "Don't give two things the primary look: one call to action at most.",
      "Don't use a chart where one number says it.",
      "Don't hand-write grid-cols-4 for the figures: a Grid goes to one column on phones.",
    ],
    parts: ["PageHeader", "Grid of StatCards", "Card", "Alert", "ListRowCard", "Chart", "Table (recent)"],
    breakpoints: "Figures go to two columns below 1024 and one below 640; cards stack.",
  },
  {
    id: "l7-settings",
    code: "L7",
    name: "Settings",
    file: "l7-settings",
    picture: <SettingsLayout />,
    use: "A person's or an organisation's preferences: contact details, language, messages, consents.",
    examples: "Notification settings, consents, employer contacts, bank accounts.",
    donts: [
      "Don't save each switch silently and also show Save: either switches apply at once, or the section ends with Save changes.",
      "Don't name a switch by its state (\"On\", \"Enable\"): name the setting.",
      "Don't nest Tabs in Tabs: one level of groups.",
      "Don't put the label before the switch: the switch comes first and its label after, in a SwitchGroup that says how changes apply.",
    ],
    parts: ["PageHeader", "Tabs or SectionNav", "FormSection", "Switch", "ListRowCard (accounts)", "ActionFooter"],
    breakpoints: "Tabs scroll sideways below 640; each switch stays before its label at every width.",
  },
  {
    id: "l8-first-run",
    code: "L8",
    name: "First run or empty",
    file: "l8-first-run",
    picture: <FirstRunLayout />,
    use: "Nothing here yet: a new employer with no employees, a member with no claims.",
    examples: "No employees yet, no claims yet, no statements yet.",
    donts: [
      "Don't show an empty Table with headers and no rows: show the EmptyState.",
      "Don't leave out the illustration when one fits, or give more than one primary Button.",
      "Don't blame the person (\"You have not…\"): say what will appear and how to start.",
    ],
    parts: ["PageHeader", "EmptyState (illustration, title, description, one Button)"],
    breakpoints: "The illustration shrinks below 640; the Button takes the full width.",
  },
  {
    id: "l9-auth",
    code: "L9",
    name: "Auth",
    file: "l9-auth",
    picture: <AuthPageLayout />,
    use: "Signing in, creating an account, a code, a forgotten password, a locked account.",
    examples: "Sign in with National ID, verify a code by SMS, reset a password.",
    donts: [
      "Don't put the Side navigation round a sign-in page: it is the public shell.",
      "Don't block paste in the password or code fields.",
      "Don't show more than one way to continue as primary.",
    ],
    parts: ["AppShell (public)", "AuthLayout", "Input", "OTPInput", "Button", "Link"],
    breakpoints: "The panel is the width of the screen below 640, with the same order.",
  },
  {
    id: "l10-error",
    code: "L10",
    name: "Error",
    file: "l10-error",
    picture: <ErrorLayout />,
    use: "A page that cannot show: not found, not allowed, a server error, planned maintenance.",
    examples: "404, 403, 500, maintenance, offline.",
    donts: [
      "Don't show a code alone (\"Error 500\"): say what happened and what to do, in the person's words.",
      "Don't drop the signed-in person out of their shell: the error page sits in the product's own AppShell, with inShell (the feature-bold page title).",
      "Don't offer no way out: a way back, then the main action.",
    ],
    parts: ["AppShell", "ErrorPage"],
    breakpoints: "Actions stack full width below 640, the main action on top.",
  },
  {
    id: "l11-print",
    code: "L11",
    name: "Print",
    file: "l11-print",
    picture: <PrintLayout />,
    use: "A document people print or keep: a receipt, a statement, a certificate.",
    examples: "Payment receipt, contribution statement, pension certificate.",
    donts: [
      "Don't print the whole page: PrintButton prints the PrintDocument sheet alone.",
      "Don't put the document's facts in an image: text, so it can be read and checked.",
      "Don't leave out the reference and the way to verify it (QR code).",
    ],
    parts: ["PageHeader (Print)", "PrintButton", "PrintDocument", "DescriptionList", "SummaryTotal", "QrCode"],
    breakpoints: "The sheet keeps its A4 proportions on screen and fills the width below 640; print is always A4, light.",
  },
  {
    id: "l12-confirmation",
    code: "L12",
    name: "Confirmation",
    file: "l12-confirmation",
    picture: <ConfirmationLayout />,
    use: "After sending something that matters: a claim, a declaration, a payment. A variant of L8.",
    examples: "Claim sent, declaration submitted, payment received.",
    donts: [
      "Don't confirm only in a Toast that disappears: show the page with the reference.",
      "Don't hide the reference: show it with Copy, and say what happens next and when.",
      "Don't offer more than one main way on.",
      "Don't build the panel from a FeaturedIcon and a heading: use the Confirmation.",
    ],
    parts: ["Confirmation (success icon, title, reference with Copy, what happens next)", "Button"],
    breakpoints: "The panel stays centred; the Button takes the full width below 640.",
  },
];

export default function PageLayoutsPage() {
  const toc: TocItem[] = [
    { id: "the-rule", title: "The rule", level: 2 },
    { id: "choose", title: "Choose a layout", level: 2 },
    ...LAYOUTS.map((l) => ({ id: l.id, title: `${l.code} ${l.name}`, level: 2 as const })),
  ];
  return (
    <DocPage href="/components/page-layouts" toc={toc}>
      <PageHeader
        eyebrow="Patterns"
        title="Page layouts"
        lead="Every RSSB screen is one of these twelve layouts, inside the App shell. Pick the layout first, then the components it is made of."
      />

      <H2 id="the-rule">The rule</H2>
      <Callout title="One screen, one layout">
        Every screen uses exactly one of the layouts on this page. When a request fits none, use the closest and leave a <Code>{"{/* RSSB-GAP: layout · … */}"}</Code> marker where it
        does not fit, then report it. Never invent a layout.
      </Callout>
      <ul className="prose-ul">
        <li>Read the request for what the person does: find many things (L2), look at one (L3), decide on one (L4), enter information (L5), see where things stand (L6), change preferences (L7).</li>
        <li>Nothing yet is L8; after sending something it is L12; signing in is L9; a page that cannot show is L10; a document to keep is L11.</li>
        <li>Each layout names its components: use them, in that order, and the rules of each.</li>
      </ul>

      <H2 id="choose">Choose a layout</H2>
      <DocTable
        caption="Page layouts"
        columns={[{ label: "Layout", width: "22%" }, { label: "Use it for", width: "40%" }, { label: "For example" }]}
        rows={LAYOUTS.map((l) => ({ key: l.id, cells: [`${l.code} ${l.name}`, l.use, l.examples] }))}
      />

      {LAYOUTS.map((l) => (
        <section key={l.id} aria-labelledby={l.id}>
          <H2 id={l.id}>{`${l.code} ${l.name}`}</H2>
          <P>{l.use}</P>
          <ComponentPreview code={source(l.file)} label={`${l.name} layout`}>
            <ExampleWidth id={l.id} width="full">
              <Thumb label={`${l.code} ${l.name}: ${l.parts.join(", ")}`}>{l.picture}</Thumb>
            </ExampleWidth>
          </ComponentPreview>
          <H3 id={`${l.id}-donts`}>Don&apos;ts</H3>
          <ul className="prose-ul">
            {l.donts.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
          <H3 id={`${l.id}-parts`}>Made of</H3>
          <P>{l.parts.join(", ")}.</P>
          <H3 id={`${l.id}-breakpoints`}>Breakpoints</H3>
          <P>{l.breakpoints}</P>
        </section>
      ))}
    </DocPage>
  );
}
