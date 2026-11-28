import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PropsTable } from "@/components/docs/PropsTable";
import { Code, P } from "@/components/docs/Typography";
import { VariantMatrix } from "@/components/docs/VariantMatrix";
import { SegmentedControl, SegmentedControlItem, type SegmentedControlSize } from "@/registry/ui/segmented-control";
import { ContributionsChart } from "./_examples/contributions-chart";
import { PensionEstimate } from "./_examples/controlled";
import { PaymentFrequency } from "./_examples/disabled-control";
import { StatementPeriod } from "./_examples/disabled-option";
import { EmployeeList } from "./_examples/employees";
import { FacilityFinder } from "./_examples/facility-finder";
import { HistoryRange } from "./_examples/five-options";
import { AmountView } from "./_examples/focus";
import { DependantView } from "./_examples/full-width";
import { ChartPeriod } from "./_examples/hero";
import { MapLayer } from "./_examples/hover";
import { ClaimsLayout } from "./_examples/icons";
import { ViewFrench } from "./_examples/long-labels";
import { ContributionsHeader } from "./_examples/size-md";
import { ClaimsToolbar } from "./_examples/size-sm";
import { FacilityView } from "./_examples/two-options";
import { SortClaims } from "./_examples/visible-label";

export const metadata: Metadata = { title: "Segmented control" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "segmented-control", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

/* The colour table (the `colours` object in registry/ui/segmented-control.tsx), read at build time
   so the docs show the tokens the component really uses; npm run check:contrast reads it too. */
type PartColours = Partial<Record<string, string | null>>;
function segmentedColours(): Record<string, PartColours> {
  const src = readFileSync(path.join(process.cwd(), "registry", "ui", "segmented-control.tsx"), "utf8");
  const table = /const colours[^=]*= \{\n([\s\S]*?)\n\};/.exec(src)?.[1] ?? "";
  const out: Record<string, PartColours> = {};
  for (const [, part, body] of table.matchAll(/^ {2}"?([\w-]+)"?: \{\n([\s\S]*?)\n {2}\},?$/gm)) {
    out[part] = Object.fromEntries([...body.matchAll(/(\w+): (null|"([^"]+)")/g)].map(([, k, , v]) => [k, v ?? null]));
  }
  return out;
}
const PART_NAMES: Record<string, string> = { track: "Track and options not chosen", selected: "Chosen tile" };
function ColourTable() {
  const table = segmentedColours();
  const chip = (t: string | null | undefined) => (t === undefined ? null : <Chip>{t ?? "transparent"}</Chip>);
  const states = [
    ["default", "bg", "fg", "border"],
    ["hover", "bgHover", "fgHover", "borderHover"],
    ["disabled", "bgDisabled", "fgDisabled", "borderDisabled"],
  ] as const;
  const rows = Object.entries(table).flatMap(([part, c]) =>
    states
      .filter(([state, bg, fg, border]) => state === "default" || bg in c || fg in c || border in c)
      .map(([state, bg, fg, border]) => ({
        key: `${part}-${state}`,
        cells: [
          <CellText key="n">{state === "default" ? PART_NAMES[part] : `${PART_NAMES[part]} · ${state}`}</CellText>,
          <span key="f" className="flex flex-col items-start gap-8">
            {chip(c[bg])}
            {chip(c[border])}
          </span>,
          <span key="t">{chip(c[fg])}</span>,
        ],
      })),
  );
  return (
    <DocTable
      caption="Segmented control colour tokens by part and state"
      columns={[
        { label: "Part · state", width: "36%" },
        { label: "Fill, then edge", width: "32%" },
        { label: "Label and icon", width: "32%" },
      ]}
      rows={rows}
    />
  );
}

const STATE_COLUMNS = [
  { id: "default", label: "Default" },
  { id: "focus", label: "Focus-visible" },
  { id: "option-disabled", label: "Option disabled" },
  { id: "disabled", label: "Disabled" },
];
const SIZE_ROWS = [
  { id: "md", label: "md" },
  { id: "sm", label: "sm" },
];
function StateCell({ row, column }: { row: string; column: string }) {
  return (
    <SegmentedControl aria-label={`View, ${row}, ${column}`} size={row as SegmentedControlSize} defaultValue="list" disabled={column === "disabled"} className="w-max">
      <SegmentedControlItem value="list" {...(column === "focus" ? { "data-force-state": "focus" } : {})}>
        List
      </SegmentedControlItem>
      <SegmentedControlItem value="map" disabled={column === "option-disabled"}>
        Map
      </SegmentedControlItem>
    </SegmentedControl>
  );
}
const statesCode = `// Default: one option is always chosen (defaultValue, or the first option).
<SegmentedControl aria-label="View" defaultValue="list">
  <SegmentedControlItem value="list">List</SegmentedControlItem>
  <SegmentedControlItem value="map">Map</SegmentedControlItem>
</SegmentedControl>

// Focus-visible follows the keyboard; hover follows the pointer. The matrix draws focus statically.

// One option disabled, or the whole control.
<SegmentedControlItem value="map" disabled>Map</SegmentedControlItem>
<SegmentedControl aria-label="View" defaultValue="list" disabled>...</SegmentedControl>

// sm (36) beside sm controls in a dense desktop toolbar; md (40) everywhere else.
<SegmentedControl aria-label="View" size="sm">...</SegmentedControl>`;

const usageCode = `import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

export function ChartPeriod({ period, onPeriodChange }: { period: string; onPeriodChange: (p: string) => void }) {
  return (
    <SegmentedControl aria-label="Chart period" value={period} onValueChange={onPeriodChange}>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
      <SegmentedControlItem value="quarter">Quarter</SegmentedControlItem>
      <SegmentedControlItem value="year">Year</SegmentedControlItem>
    </SegmentedControl>
  );
}`;

type PartProp = { name: string; type: string; default: unknown; required: boolean; description: string };
function ItemPart() {
  const spec = JSON.parse(readFileSync(path.join(process.cwd(), "..", "specs", "segmented-control.spec.json"), "utf8")) as { parts: { name: string; props: PartProp[] }[] };
  const rows = (spec.parts.find((p) => p.name === "SegmentedControlItem")?.props ?? []).map((p) => ({
    prop: p.name,
    type: p.type.split(" | "),
    ...(p.default === null || p.default === undefined ? {} : { default: typeof p.default === "string" ? `"${p.default}"` : String(p.default) }),
    required: p.required,
    description: p.description,
  }));
  return (
    <>
      <P>
        <Code>SegmentedControlItem</Code>, one option. Based on the <Code>{'<input type="radio">'}</Code> element, drawn as the chosen tile: input attributes (
        <Code>id</Code>, <Code>onChange</Code> ...) go to the native radio, and <Code>ref</Code> is the radio. The control sets <Code>name</Code>, <Code>form</Code>{" "}
        and <Code>checked</Code>; <Code>className</Code> and <Code>style</Code> go to the cell.
      </P>
      <PropsTable rows={rows} caption="SegmentedControlItem props" />
    </>
  );
}

export default function SegmentedControlPage() {
  const examples: ComponentExample[] = [
    /* ---- Options, sizes, states ---- */
    {
      id: "two-options",
      title: "Two options",
      notes: [
        "The smallest set: two views of the same results. Every option is as wide as the widest, so the chosen tile keeps its size as it moves. The track is bg-subtle with a border-soft edge; the chosen option is a bg-raised tile with a border-soft edge and a text-primary label.",
      ],
      code: source("two-options"),
      render: (
        <ExampleWidth id="two-options" width="fit">
          <FacilityView />
        </ExampleWidth>
      ),
    },
    {
      id: "five-options",
      title: "Five options",
      notes: ["Five is the most a segmented control holds; with more, or with long names, use a Select. Order the options in their natural order: here, by length of time."],
      code: source("five-options"),
      render: (
        <ExampleWidth id="five-options" width="fit">
          <HistoryRange />
        </ExampleWidth>
      ),
    },
    {
      id: "with-icons",
      title: "With icons",
      notes: ["An icon of 16 before each label, in the label's colour. Give every option one, or none, and keep the label: an icon alone does not say which view it is."],
      code: source("icons"),
      render: (
        <ExampleWidth id="with-icons" width="fit">
          <ClaimsLayout />
        </ExampleWidth>
      ),
    },
    {
      id: "size-md",
      title: "Medium (default)",
      notes: [
        <>
          <Code>md</Code>, 40 tall, as the md Buttons and fields beside it. Use it in page and card headers, over charts and lists, and on every touch screen.
        </>,
      ],
      code: source("size-md"),
      render: (
        <ExampleWidth id="size-md" width="fit">
          <ContributionsHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "size-sm",
      title: "Small",
      notes: [
        <>
          <Code>size=&quot;sm&quot;</Code>, 36 tall, beside sm Buttons in a dense desktop toolbar used with a pointer, such as an officer&apos;s claims table.
        </>,
      ],
      code: source("size-sm"),
      render: (
        <ExampleWidth id="size-sm" width="fit">
          <ClaimsToolbar />
        </ExampleWidth>
      ),
    },
    {
      id: "hover",
      title: "Hover",
      notes: ["Point at an option that is not chosen: its label turns text-primary. The whole cell is the target.", "Try it: point at each option."],
      code: source("hover"),
      render: (
        <ExampleWidth id="hover" width="fit">
          <MapLayer />
        </ExampleWidth>
      ),
    },
    {
      id: "focus-visible",
      title: "Focus-visible",
      notes: [
        "Keyboard focus draws the 2px border-focus ring 2px outside the tile, drawn statically on the first option here. The control is one Tab stop: Tab lands on the chosen option and the arrow keys move and choose.",
      ],
      a11y: "The arrow keys wrap from the last option to the first and skip disabled options. All of it is the browser's own radio behaviour.",
      code: source("focus"),
      render: (
        <ExampleWidth id="focus-visible" width="fit">
          <AmountView />
        </ExampleWidth>
      ),
    },
    {
      id: "disabled-option",
      title: "Disabled option",
      notes: ["An option that cannot be chosen yet: text-disabled with a not-allowed pointer. Say why under the control and link it with aria-describedby."],
      a11y: "The arrow keys skip a disabled option.",
      code: source("disabled-option"),
      render: (
        <ExampleWidth id="disabled-option" width="fit">
          <StatementPeriod />
        </ExampleWidth>
      ),
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: [
        <>
          <Code>disabled</Code> on the control fades every option; the chosen tile keeps its place with a faded <Code>border-soft-disabled</Code> edge, so the
          setting still reads. Say who can change it.
        </>,
      ],
      code: source("disabled-control"),
      render: (
        <ExampleWidth id="disabled" width="fit">
          <PaymentFrequency />
        </ExampleWidth>
      ),
    },
    {
      id: "full-width",
      title: "Full width",
      notes: [
        <>
          <Code>className=&quot;w-full&quot;</Code> fills the row, each option an equal share: on a phone, or across the top of a card. Drawn here 400 wide.
        </>,
      ],
      code: source("full-width"),
      render: (
        <ExampleWidth id="full-width" width="form">
          <DependantView />
        </ExampleWidth>
      ),
    },
    {
      id: "visible-label",
      title: "With a visible label",
      notes: [
        <>
          When the control needs a visible label, write it beside the control and point <Code>aria-labelledby</Code> at it. Otherwise name the control with{" "}
          <Code>aria-label</Code>: the heading or chart above usually says what it changes.
        </>,
      ],
      code: source("visible-label"),
      render: (
        <ExampleWidth id="visible-label" width="fit">
          <SortClaims />
        </ExampleWidth>
      ),
    },
    {
      id: "controlled",
      title: "Controlled",
      notes: [
        <>
          Pass <Code>value</Code> and <Code>onValueChange</Code> when your code owns the view. <Code>onValueChange</Code> receives the chosen option&apos;s value
          once per change, by pointer or keyboard. The view changes at once: no Apply button.
        </>,
        "Try it: choose Lump sum.",
      ],
      a11y: 'The amount is in a role="status" line, read out without moving focus.',
      code: source("controlled"),
      render: (
        <ExampleWidth id="controlled" width="fit">
          <PensionEstimate />
        </ExampleWidth>
      ),
    },
    {
      id: "long-labels",
      title: "Long labels",
      notes: [
        "French and Kinyarwanda run up to half again as long as English. Labels wrap inside their option rather than being cut short, and the track grows with them. Drawn here 400 wide; set lang on the control when its labels are in another language than the page.",
      ],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="form">
          <ViewFrench />
        </ExampleWidth>
      ),
    },
    {
      id: "states-compared",
      title: "States compared",
      notes: ["Both sizes in each state, and the tokens each part reads. Hover is not drawn: point at an option in the examples above."],
      code: statesCode,
      render: (
        <ExampleWidth id="states-compared" width="full">
          <div className="grid gap-24">
            <VariantMatrix caption="Segmented control by size and state" rowHeader="Size" rows={SIZE_ROWS} columns={STATE_COLUMNS} cell={(row, column) => <StateCell row={row} column={column} />} />
            <ColourTable />
          </div>
        </ExampleWidth>
      ),
    },

    /* ---- RSSB views ---- */
    {
      id: "contributions",
      title: "Contributions by month or year",
      notes: ["The member's contributions, by month or by year: the same money, grouped two ways. The control sits at the end of the section heading it changes."],
      code: source("contributions-chart"),
      render: (
        <ExampleWidth id="contributions" width="form">
          <ContributionsChart />
        </ExampleWidth>
      ),
    },
    {
      id: "facility-finder",
      title: "Facility finder",
      notes: ["Three kinds of health facility near the member, full width on a phone. The line under the control says how many are shown, and is read out when the choice changes."],
      code: source("facility-finder"),
      render: (
        <ExampleWidth id="facility-finder" width="form">
          <FacilityFinder />
        </ExampleWidth>
      ),
    },
    {
      id: "employees",
      title: "Employees by status",
      notes: ["An employer's people, active, on leave or gone: three views of one list. Counts and actions belong in the list, not in the control."],
      code: source("employees"),
      render: (
        <ExampleWidth id="employees" width="form">
          <EmployeeList />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="segmented-control"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="fit">
            <ChartPeriod />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/contributions/chart-period.tsx",
        code: usageCode,
        intro: (
          <>
            Use a segmented control for two to five options that change how one view is shown, when the change should happen at once: a period, a layout, a
            filter of one list. <Code>SegmentedControl</Code> is the track and holds the value; each <Code>SegmentedControlItem</Code> is one option.
          </>
        ),
        guidance: [
          <>
            <strong>A segmented control, tabs or radios?</strong> The same content drawn differently: a segmented control. Different content in each view: Tabs.
            An answer to a question, sent with a form: a RadioGroup.
          </>,
          <>
            <strong>Name it</strong> with <Code>aria-label</Code>, or with <Code>aria-labelledby</Code> on a visible label beside it.
          </>,
          "Two to five options, one or two words each, sentence case, in their natural order (time, size), otherwise by how often they are used.",
          "One option is always chosen. Choosing changes the view at once: no Apply button, no navigation, no submit.",
          <>
            <Code>md</Code> by default and on touch screens; <Code>sm</Code> only beside sm controls in a dense desktop toolbar.
          </>,
          <>
            On a phone, <Code>className=&quot;w-full&quot;</Code> gives each option an equal share of the row.
          </>,
          "Copy segmented-control.tsx beside icon.tsx.",
        ],
      }}
      examples={examples}
      api={<ItemPart />}
    />
  );
}
