import type { Metadata } from "next";
import { Callout } from "@/components/docs/Callout";
import { Chip, DocTable } from "@/components/docs/DocTable";
import { DocPage } from "@/components/docs/DocPage";
import type { TocItem } from "@/components/docs/OnThisPage";
import { Code, H2, H3, P, PageHeader } from "@/components/docs/Typography";
import { GLOBAL_RULE_COUNT, GLOBAL_RULES } from "../_patterns/global-rules";

export const metadata: Metadata = { title: "Patterns overview and rules" };

const link = (href: string, label: string) => (
  <a href={href} className="prose-a">
    {label}
  </a>
);
const pattern = (id: string, label: string) => link(`/components/${id}`, label);
const layout = (anchor: string, label: string) => link(`/components/page-layouts#${anchor}`, label);

/* What the person is doing on the screen, the pattern that does it, and its layout. */
const CHOOSE: { doing: string; pattern: React.ReactNode; layout: React.ReactNode }[] = [
  { doing: "Find one of many things, work through a queue", pattern: pattern("list-page", "List page"), layout: layout("l2-list", "L2") },
  { doing: "Work through a queue without leaving it", pattern: pattern("master-detail", "Master-detail queue"), layout: layout("l2-list", "L2") },
  { doing: "Read numbers over a period, export, print", pattern: pattern("statements", "Statements and reports"), layout: layout("l2-list", "L2") },
  { doing: "Look at one record", pattern: pattern("record-detail", "Record detail"), layout: layout("l3-record", "L3") },
  { doing: "Help a caller: find them, read, log a note", pattern: pattern("support-record", "Support record"), layout: layout("l3-record", "L3") },
  { doing: "Decide on a case, approve, review documents", pattern: pattern("review-and-decide", "Review and decide"), layout: layout("l4-review", "L4") },
  { doing: "Compare versions and settle which is right", pattern: pattern("reconciliation", "Reconciliation"), layout: layout("l4-review", "L4") },
  { doing: "Enter information in steps", pattern: pattern("form-wizard", "Form wizard"), layout: layout("l5-form", "L5") },
  { doing: "Enter a long form in sections, saved as you go", pattern: pattern("long-form", "Long form"), layout: layout("l5-form", "L5") },
  { doing: "Finish tasks in any order, then send", pattern: pattern("task-list-hub", "Task list hub"), layout: layout("l5-form", "L5") },
  { doing: "Do one thing with one button", pattern: pattern("single-task", "Single-task flow"), layout: layout("l5-form", "L5") },
  { doing: "Book a time", pattern: pattern("appointment-booking", "Appointment booking"), layout: layout("l5-form", "L5") },
  { doing: "Pay", pattern: pattern("payment-flow", "Payment flow"), layout: layout("l5-form", "L5") },
  { doing: "Declare a month from a file", pattern: pattern("monthly-declaration", "Monthly declaration"), layout: layout("l5-form", "L5") },
  { doing: "Check one person or number", pattern: pattern("lookup", "Lookup and confirm"), layout: layout("l1-app-shell", "L1 content") },
  { doing: "See where things stand, the one thing to do now", pattern: pattern("dashboard", "Dashboard"), layout: layout("l6-dashboard", "L6") },
  { doing: "Change preferences, consents, accounts", pattern: pattern("settings", "Settings"), layout: layout("l7-settings", "L7") },
  { doing: "Nothing here yet", pattern: pattern("first-run", "First run and empty"), layout: layout("l8-first-run", "L8") },
  { doing: "Sign in, reset a password, verify a code", pattern: pattern("auth-layout", "Sign-in pages"), layout: layout("l9-auth", "L9") },
  { doing: "A page that cannot show", pattern: pattern("error-page", "Error pages"), layout: layout("l10-error", "L10") },
  { doing: "A document to keep or print", pattern: pattern("print-document", "Print layout"), layout: layout("l11-print", "L11") },
  { doing: "After sending something that matters", pattern: pattern("confirmation", "Confirmation"), layout: layout("l12-confirmation", "L12") },
];

export default function PatternsOverviewPage() {
  const toc: TocItem[] = [
    { id: "one-layout", title: "One screen, one layout", level: 2 },
    { id: "choose", title: "Choose a pattern", level: 2 },
    { id: "donts", title: "Don'ts for every screen", level: 2 },
    ...GLOBAL_RULES.map((g) => ({ id: `donts-${g.id}`, title: g.title, level: 3 as const })),
    { id: "gap", title: "When nothing fits: RSSB-GAP", level: 2 },
  ];
  const counts = (["lint", "render", "review"] as const).map((c) => `${GLOBAL_RULES.flatMap((g) => g.rules).filter((r) => r.check === c).length} ${c}`).join(", ");
  return (
    <DocPage href="/components/patterns-overview" toc={toc}>
      <PageHeader
        eyebrow="Patterns"
        title="Patterns overview and rules"
        lead="Every RSSB screen is one pattern built from one page layout, inside the App shell. This page is the rulebook every pattern shares: how to choose, and the Don'ts that apply everywhere."
      />

      <H2 id="one-layout">One screen, one layout</H2>
      <Callout title="The one-layout rule">
        A screen uses exactly one of the twelve {link("/components/page-layouts", "page layouts")} (L1 to L12) and follows one pattern on top of it. Never mix two layouts on one screen, never
        invent a thirteenth. A request that fits nothing gets the closest pattern and an <Code>RSSB-GAP</Code> marker where it does not fit.
      </Callout>
      <ul className="prose-ul">
        <li>Start from what the person does on the screen, not from what the request calls it: &quot;a nice dashboard&quot; for approving payments is Review and decide, not a Dashboard.</li>
        <li>Find the request in the {link("/components/prompt-to-layout", "Prompt to layout guide")}; it names the layout, the pattern and the components.</li>
        <li>Build only from the components the pattern lists, in its order, and follow the pattern&apos;s own Don&apos;ts as well as the ones below.</li>
        <li>Check the screen: {link("/components/rule-enforcement", "How rules are enforced")} says which rules run where.</li>
      </ul>

      <H2 id="choose">Choose a pattern</H2>
      <P>Read the left column as &quot;the person wants to…&quot;. The first row that fits is the pattern.</P>
      <DocTable
        caption="Choose a pattern"
        columns={[{ label: "The person wants to", width: "46%" }, { label: "Pattern", width: "30%" }, { label: "Layout" }]}
        rows={CHOOSE.map((c) => ({ key: c.doing, cells: [c.doing, c.pattern, c.layout] }))}
      />

      <H2 id="donts">Don&apos;ts for every screen</H2>
      <P>
        {GLOBAL_RULE_COUNT} rules ({counts}) that apply to every screen, on top of each pattern&apos;s own. <Chip>lint</Chip> is caught in the source, <Chip>render</Chip> in a browser,{" "}
        <Chip>review</Chip> by a person or agent reading the screen. A rule id without a slash runs today in <Code>npm run lint:usage</Code>; the <Code>global/</Code> rules are the checker&apos;s.
      </P>
      {GLOBAL_RULES.map((g) => (
        <section key={g.id} aria-labelledby={`donts-${g.id}`}>
          <H3 id={`donts-${g.id}`}>{g.title}</H3>
          <DocTable
            caption={`Don'ts: ${g.title.toLowerCase()}`}
            columns={[{ label: "Don't", width: "62%" }, { label: "Caught by", width: "12%" }, { label: "Rule" }]}
            rows={g.rules.map((r) => ({
              key: r.rule,
              cells: [
                <span key="t" data-dont={r.rule} data-check={r.check}>
                  {r.text}
                </span>,
                <Chip key="c">{r.check}</Chip>,
                <Chip key="r">{r.rule}</Chip>,
              ],
            }))}
          />
        </section>
      ))}

      <H2 id="gap">When nothing fits: RSSB-GAP</H2>
      <P>The system never grows inside a product. When a screen needs something the system does not have:</P>
      <ol className="prose-ul" style={{ listStyle: "decimal" }}>
        <li>Use the closest pattern and layout, and the closest existing component or value that is correct.</li>
        <li>
          Leave a marker where the gap is: <Code>{"{/* RSSB-GAP: <what is missing> */}"}</Code> in JSX, <Code>{"/* RSSB-GAP: … */"}</Code> in CSS.
        </li>
        <li>
          Report it, one line per gap, the parts joined by &quot;·&quot;: <Code>component|token|variant|prop|layout</Code>, the name you needed, where (<Code>file:line</Code>), what you used instead, and why nothing existing fits.
        </li>
      </ol>
      <P>Never style a raw element to look like a missing component, never invent a token, prop, value or layout. The design-system owner decides what is added.</P>
    </DocPage>
  );
}
