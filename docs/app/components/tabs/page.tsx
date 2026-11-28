import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PropsTable } from "@/components/docs/PropsTable";
import { Code, P } from "@/components/docs/Typography";
import { VariantMatrix } from "@/components/docs/VariantMatrix";
import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsOrientation } from "@/registry/ui/tabs";
import { ClaimReview } from "./_examples/claim-review";
import { ClaimsPeriod } from "./_examples/controlled";
import { Declarations } from "./_examples/counts";
import { PensionRecord } from "./_examples/disabled";
import { EmployeeContributions } from "./_examples/employer-payroll";
import { StatementYears } from "./_examples/focus";
import { MemberRecord } from "./_examples/hero";
import { BenefitTabs } from "./_examples/horizontal";
import { HelpTopics } from "./_examples/hover";
import { HealthCover } from "./_examples/icons";
import { SettingsKinyarwanda } from "./_examples/long-labels";
import { StatementLoader } from "./_examples/manual";
import { Inbox } from "./_examples/notifications";
import { BranchSettings } from "./_examples/officer-settings";
import { EmployerFile } from "./_examples/overflow";
import { AccountSettings } from "./_examples/vertical";

export const metadata: Metadata = { title: "Tabs" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "tabs", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

/* The colour table (the `colours` object in registry/ui/tabs.tsx), read at build time so the docs
   show the tokens the component really uses; npm run check:contrast reads the same table. */
type PartColours = Partial<Record<"bg" | "fg" | "border" | "bgHover" | "fgHover" | "fgDisabled", string | null>>;
function tabColours(): Record<string, PartColours> {
  const src = readFileSync(path.join(process.cwd(), "registry", "ui", "tabs.tsx"), "utf8");
  const table = /const colours[^=]*= \{\n([\s\S]*?)\n\};/.exec(src)?.[1] ?? "";
  const out: Record<string, PartColours> = {};
  for (const [, part, body] of table.matchAll(/^ {2}"?([\w-]+)"?: \{\n([\s\S]*?)\n {2}\},?$/gm)) {
    out[part] = Object.fromEntries([...body.matchAll(/(\w+): (null|"([^"]+)")/g)].map(([, k, , v]) => [k, v ?? null]));
  }
  return out;
}
const PART_NAMES: Record<string, string> = {
  tab: "Horizontal tab",
  tabSelected: "Horizontal tab, chosen",
  indicator: "Bar under the chosen tab",
  line: "Line under the list",
  verticalTab: "Vertical tab",
  verticalSelected: "Vertical tab, chosen",
};
function ColourTable() {
  const table = tabColours();
  const chip = (t: string | null | undefined) => (t === undefined ? null : <Chip>{t ?? "transparent"}</Chip>);
  const rows = Object.entries(table).flatMap(([part, c]) =>
    (
      [
        ["default", "bg", "fg", "border"],
        ["hover", "bgHover", "fgHover", ""],
        ["disabled", "", "fgDisabled", ""],
      ] as const
    )
      .filter(([state, bg, fg, border]) => (state === "default" ? true : (bg && bg in c) || fg in c || (border && border in c)))
      .map(([state, bg, fg, border]) => ({
        key: `${part}-${state}`,
        cells: [
          <CellText key="n">{state === "default" ? PART_NAMES[part] : `${PART_NAMES[part]} · ${state}`}</CellText>,
          <span key="f" className="flex flex-col items-start gap-8">
            {bg && c[bg] ? chip(c[bg]) : null}
            {border ? chip(c[border]) : null}
          </span>,
          <span key="t">{chip(c[fg])}</span>,
        ],
      })),
  );
  return (
    <DocTable
      caption="Tabs colour tokens by part and state"
      columns={[
        { label: "Part · state", width: "36%" },
        { label: "Fill or edge", width: "32%" },
        { label: "Text and icon", width: "32%" },
      ]}
      rows={rows}
    />
  );
}

const STATE_COLUMNS = [
  { id: "idle", label: "Not chosen" },
  { id: "selected", label: "Chosen" },
  { id: "focus", label: "Focus-visible" },
  { id: "disabled", label: "Disabled" },
];
const STATE_ROWS = [
  { id: "horizontal", label: "horizontal" },
  { id: "vertical", label: "vertical" },
];
function StateCell({ row, column }: { row: string; column: string }) {
  return (
    <Tabs value={column === "idle" || column === "disabled" ? "other" : "claims"} orientation={row as TabsOrientation} className="w-max">
      <TabsList aria-label={`Claims tab, ${row}, ${column}`}>
        <TabsTrigger value="claims" count={3} disabled={column === "disabled"} {...(column === "focus" ? { "data-force-state": "focus" } : {})}>
          Claims
        </TabsTrigger>
      </TabsList>
      {/* The panel the tab controls; not drawn in the matrix. */}
      <TabsContent value="claims" tabIndex={-1} className="sr-only">
        3 claims
      </TabsContent>
    </Tabs>
  );
}
const statesCode = `// Not chosen and chosen: the Tabs value decides which tab is chosen.
<Tabs defaultValue="claims">
  <TabsList aria-label="Member record">
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="claims" count={3}>Claims</TabsTrigger>
  </TabsList>
  ...
</Tabs>

// Focus-visible follows the keyboard; hover follows the pointer. The matrix draws focus statically.

// Disabled: one tab. Prefer leaving it out.
<TabsTrigger value="payments" disabled>Payments</TabsTrigger>`;

const usageCode = `import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function MemberRecord() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Member record">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="contributions">Contributions</TabsTrigger>
        <TabsTrigger value="claims" count={2}>Claims</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">...</TabsContent>
      <TabsContent value="contributions">...</TabsContent>
      <TabsContent value="claims">...</TabsContent>
    </Tabs>
  );
}`;

/* The parts: their props come from the spec's "parts" (generated from tabs.tsx). */
type PartProp = { name: string; type: string; default: unknown; required: boolean; description: string };
function Parts() {
  const spec = JSON.parse(readFileSync(path.join(process.cwd(), "..", "specs", "tabs.spec.json"), "utf8")) as { parts: { name: string; props: PartProp[] }[] };
  const rowsOf = (name: string) =>
    (spec.parts.find((p) => p.name === name)?.props ?? []).map((p) => ({
      prop: p.name,
      type: p.type.split(" | "),
      ...(p.default === null || p.default === undefined ? {} : { default: typeof p.default === "string" ? `"${p.default}"` : String(p.default) }),
      required: p.required,
      description: p.description,
    }));
  return (
    <>
      <P>
        <Code>TabsList</Code>, the row or column of tabs: a <Code>{"<div role=\"tablist\">"}</Code>. Name it with <Code>aria-label</Code>, or with{" "}
        <Code>aria-labelledby</Code> on a visible heading.
      </P>
      <PropsTable rows={rowsOf("TabsList")} caption="TabsList props" />
      <P>
        <Code>TabsTrigger</Code>, one tab: a <Code>{"<button role=\"tab\">"}</Code>. Button attributes (<Code>onClick</Code>, <Code>aria-describedby</Code> ...) go to
        the button; <Code>ref</Code> is the button.
      </P>
      <PropsTable rows={rowsOf("TabsTrigger")} caption="TabsTrigger props" />
      <P>
        <Code>TabsContent</Code>, the view of one tab: a <Code>{"<div role=\"tabpanel\">"}</Code>, hidden while another tab is chosen.
      </P>
      <PropsTable rows={rowsOf("TabsContent")} caption="TabsContent props" />
    </>
  );
}

export default function TabsPage() {
  const examples: ComponentExample[] = [
    /* ---- Orientation, slots and states ---- */
    {
      id: "horizontal",
      title: "Horizontal (default)",
      notes: [
        "Tabs in a row over their panel, 48 tall, 24 apart, on a border-default line across the full width. The chosen tab is text-link with a 2px border-selected bar under it; the others are text-secondary. The panel starts 24 under the line.",
        "Labels are nouns in sentence case, one to three words, in the order people need them, the most used first.",
      ],
      code: source("horizontal"),
      render: (
        <ExampleWidth id="horizontal" width="fit">
          <BenefitTabs />
        </ExampleWidth>
      ),
    },
    {
      id: "vertical",
      title: "Vertical",
      notes: [
        <>
          <Code>orientation=&quot;vertical&quot;</Code> puts the tabs in a column beside the panel: 40-tall rows, the chosen row <Code>bg-primary-subtle</Code> with a{" "}
          <Code>text-link</Code> label, as the current item of the side navigation. Use it for settings and for five or more sections. Below the sm breakpoint the
          column sits above the panel.
        </>,
      ],
      a11y: "The list has aria-orientation=\"vertical\": Up and Down Arrow move between the tabs.",
      code: source("vertical"),
      render: (
        <ExampleWidth id="vertical" width="fit">
          <AccountSettings />
        </ExampleWidth>
      ),
    },
    {
      id: "with-icons",
      title: "With icons",
      notes: ["An icon of 16 before each label, in the label's colour. Give every tab one, or none; the label always stays."],
      code: source("icons"),
      render: (
        <ExampleWidth id="with-icons" width="fit">
          <HealthCover />
        </ExampleWidth>
      ),
    },
    {
      id: "with-counts",
      title: "With counts",
      notes: [
        <>
          <Code>count</Code> puts a number after the label in a small Badge: things waiting in that view. Primary on the chosen tab, neutral on the others. Leave
          it out at zero rather than showing 0.
        </>,
      ],
      a11y: 'The count is part of the tab\'s name ("Drafts, 2"); countLabel says more ("Unread, 4 unread"). The Badge itself is hidden from screen readers.',
      code: source("counts"),
      render: (
        <ExampleWidth id="with-counts" width="fit">
          <Declarations />
        </ExampleWidth>
      ),
    },
    {
      id: "hover",
      title: "Hover",
      notes: [
        "Point at a tab that is not chosen: a horizontal label turns text-primary; a vertical row fills bg-subtle. The chosen tab does not change.",
        "Try it: point at each tab.",
      ],
      code: source("hover"),
      render: (
        <ExampleWidth id="hover" width="fit">
          <HelpTopics />
        </ExampleWidth>
      ),
    },
    {
      id: "focus-visible",
      title: "Focus-visible",
      notes: [
        "Keyboard focus draws the 2px border-focus ring 2px outside the tab, drawn statically on the first tab here. The list is one Tab stop: Tab lands on the chosen tab, the arrow keys move along the list and choose, and the next Tab moves into the panel.",
      ],
      a11y: "Left and Right Arrow wrap from the last tab to the first and skip disabled tabs; Home and End go to the first and last.",
      code: source("focus"),
      render: (
        <ExampleWidth id="focus-visible" width="fit">
          <StatementYears />
        </ExampleWidth>
      ),
    },
    {
      id: "disabled",
      title: "Disabled tab",
      notes: [
        "A tab that cannot be chosen yet: text-disabled with a not-allowed pointer. Say why next to the list, and link the reason with aria-describedby. Usually it is clearer to leave the tab out until it has something to show.",
      ],
      a11y: "The arrow keys skip a disabled tab.",
      code: source("disabled"),
      render: (
        <ExampleWidth id="disabled" width="fit">
          <PensionRecord />
        </ExampleWidth>
      ),
    },
    {
      id: "overflow",
      title: "Many tabs on a phone",
      notes: [
        "When the tabs do not fit, the list scrolls sideways instead of wrapping or cutting labels short, and the chosen tab is scrolled into view. Drawn here 400 wide, about a phone's width. More than seven tabs is too many: group them, or use the vertical tabs or the side navigation.",
        "Try it: swipe or scroll the list, or focus it and use the arrow keys.",
      ],
      code: source("overflow"),
      render: (
        <ExampleWidth id="overflow" width="form">
          <EmployerFile />
        </ExampleWidth>
      ),
    },
    {
      id: "controlled",
      title: "Controlled",
      notes: [
        <>
          Pass <Code>value</Code> and <Code>onValueChange</Code> when your code owns the chosen tab, to keep it in the URL or to change it from elsewhere.{" "}
          <Code>onValueChange</Code> receives the tab&apos;s value once per change, by pointer or keyboard.
        </>,
        "Try it: choose a period and the line under the panel follows.",
      ],
      code: source("controlled"),
      render: (
        <ExampleWidth id="controlled" width="fit">
          <ClaimsPeriod />
        </ExampleWidth>
      ),
    },
    {
      id: "manual-activation",
      title: "Manual activation",
      notes: [
        <>
          <Code>activation=&quot;manual&quot;</Code>: the arrow keys only move focus, and Enter or Space chooses. Use it when choosing a tab loads data, so moving
          along the list does not start a request per tab.
        </>,
        "Try it: focus a year, move with the arrow keys, then press Enter.",
      ],
      a11y: "The panel is aria-busy while its statement loads; the Spinner names what is loading.",
      code: source("manual"),
      render: (
        <ExampleWidth id="manual-activation" width="fit">
          <StatementLoader />
        </ExampleWidth>
      ),
    },
    {
      id: "long-labels",
      title: "Long labels",
      notes: [
        "Kinyarwanda and French run up to half again as long as English. Vertical tabs wrap inside their rows; horizontal tabs keep one line and the list scrolls. Set lang on the Tabs when the labels are in another language than the page.",
      ],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="fit">
          <SettingsKinyarwanda />
        </ExampleWidth>
      ),
    },
    {
      id: "states-compared",
      title: "States compared",
      notes: ["One tab in each state, horizontal and vertical, with a count, and the tokens each part reads. Hover is not drawn: point at a tab in the examples above."],
      code: statesCode,
      render: (
        <ExampleWidth id="states-compared" width="full">
          <div className="grid gap-24">
            <VariantMatrix caption="Tabs by orientation and state" rowHeader="Orientation" rows={STATE_ROWS} columns={STATE_COLUMNS} cell={(row, column) => <StateCell row={row} column={column} />} />
            <ColourTable />
          </div>
        </ExampleWidth>
      ),
    },

    /* ---- RSSB views ---- */
    {
      id: "claim-review",
      title: "Claim under review",
      notes: [
        "An officer reviewing one claim: the claim's heading names the tabs (aria-labelledby), and the attachments tab counts the files. Each view is one part of the same claim, so the officer moves between them without losing the page.",
      ],
      code: source("claim-review"),
      render: (
        <ExampleWidth id="claim-review" width="fit">
          <ClaimReview />
        </ExampleWidth>
      ),
    },
    {
      id: "employee-contributions",
      title: "Contributions by scheme",
      notes: ["An employer's November contributions, one tab per scheme: the same people, different amounts, so the columns stay put as the tabs change."],
      code: source("employer-payroll"),
      render: (
        <ExampleWidth id="employee-contributions" width="fit">
          <EmployeeContributions />
        </ExampleWidth>
      ),
    },
    {
      id: "messages",
      title: "Messages",
      notes: ["The member's messages, unread first. The count says how many are waiting; its countLabel reads \"4 unread\"."],
      code: source("notifications"),
      render: (
        <ExampleWidth id="messages" width="fit">
          <Inbox />
        </ExampleWidth>
      ),
    },
    {
      id: "branch-settings",
      title: "Branch settings",
      notes: ["A branch manager's settings as vertical tabs with icons and a count: four sections side by side on a desktop, stacked over the panel on a phone."],
      code: source("officer-settings"),
      render: (
        <ExampleWidth id="branch-settings" width="fit">
          <BranchSettings />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="tabs"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="fit">
            <MemberRecord />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/members/[id]/page.tsx",
        code: usageCode,
        intro: (
          <>
            Use tabs for views of one thing that people switch between without leaving the page, when they need one view at a time: the overview, contributions
            and claims of one member. <Code>Tabs</Code> holds the chosen tab; <Code>TabsList</Code> names and holds the <Code>TabsTrigger</Code> tabs; each{" "}
            <Code>TabsContent</Code> is the view of the tab with the same <Code>value</Code>.
          </>
        ),
        guidance: [
          <>
            <strong>Tabs, a Segmented control or the side navigation?</strong> Different content in each view: tabs. One view drawn differently (Month or Year,
            List or Map): a Segmented control. Pages of the product: the side navigation, with links.
          </>,
          <>
            <strong>Name the list</strong> with <Code>aria-label</Code>, or with <Code>aria-labelledby</Code> on the heading above it.
          </>,
          "Two to seven tabs. Labels are nouns in sentence case, one to three words; never two lines in a horizontal tab.",
          <>
            <strong>Horizontal by default.</strong> <Code>orientation=&quot;vertical&quot;</Code> for settings, five or more sections, or labels too long for a row.
          </>,
          "Choosing a tab never submits or leaves the page. Do not split one form across tabs: people miss the fields in the hidden views. A process in steps is a stepper.",
          "Never put the only copy of something people must read in a tab that is not chosen at first.",
          <>
            A count only when something waits there: <Code>count</Code>, with <Code>countLabel</Code> when the number needs words.
          </>,
          "Copy tabs.tsx beside badge.tsx and icon.tsx.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
