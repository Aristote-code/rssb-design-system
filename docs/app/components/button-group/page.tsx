import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { ButtonGroup, ButtonGroupItem, type ButtonGroupSize } from "@/registry/ui/button-group";
import { Icon } from "@/registry/ui/icon";
import { ChartLines } from "./_examples/chart-range";
import { DisabledItems } from "./_examples/disabled";
import { EmployeesToolbar } from "./_examples/employees-toolbar";
import { ClaimActions } from "./_examples/hero";
import { IconOnly } from "./_examples/icon-only";
import { ClaimHeader } from "./_examples/record-header";
import { LargeGroup } from "./_examples/size-lg";
import { MediumGroup } from "./_examples/size-md";
import { SmallGroup } from "./_examples/size-sm";
import { StatementMonths } from "./_examples/statement-months";
import { TextOnly } from "./_examples/text-only";
import { FacilityFilters } from "./_examples/toggle";
import { TranslatedGroups } from "./_examples/translated";

export const metadata: Metadata = { title: "Button group" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "button-group", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
}

const usageCode = `import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";

export function StatementActions() {
  return (
    <ButtonGroup aria-label="Statement">
      <ButtonGroupItem leadingIcon="printer">Print</ButtonGroupItem>
      <ButtonGroupItem leadingIcon="document-download">Download</ButtonGroupItem>
    </ButtonGroup>
  );
}`;

export default function ButtonGroupPage() {
  const examples: ComponentExample[] = [
    {
      id: "size-md",
      title: "Medium",
      notes: [
        "The default: 40 tall with 20 icons, beside md Buttons and fields. Items are 16 across with 8 between icon and label, and share one border-soft edge.",
      ],
      code: source("size-md"),
      render: (
        <ExampleWidth id="size-md">
          <MediumGroup />
        </ExampleWidth>
      ),
    },
    {
      id: "size-sm",
      title: "Small",
      notes: [
        <><Code>size=&quot;sm&quot;</Code>: 36 tall with 16 icons, in a dense toolbar such as a table toolbar or a document viewer.</>,
      ],
      code: source("size-sm"),
      render: (
        <ExampleWidth id="size-sm">
          <SmallGroup />
        </ExampleWidth>
      ),
    },
    {
      id: "size-lg",
      title: "Large",
      notes: [
        <><Code>size=&quot;lg&quot;</Code>: 48 tall, beside lg Buttons on a phone screen.</>,
      ],
      code: source("size-lg"),
      render: (
        <ExampleWidth id="size-lg">
          <LargeGroup />
        </ExampleWidth>
      ),
    },
    {
      id: "text-only",
      title: "Labels only",
      notes: [
        "Without icons, each item is its verb. Keep every item in a group the same: all with an icon, or none.",
      ],
      code: source("text-only"),
      render: (
        <ExampleWidth id="text-only">
          <TextOnly />
        </ExampleWidth>
      ),
    },
    {
      id: "icon-only",
      title: "Icon only",
      notes: [
        <><Code>iconOnly</Code> items are square and hold one <Code>Icon</Code>, sized by the group. Each needs an <Code>aria-label</Code>.</>,
      ],
      a11y: "Every icon-only item is named by its aria-label: \"Previous page\", \"Zoom in\".",
      code: source("icon-only"),
      render: (
        <ExampleWidth id="icon-only">
          <IconOnly />
        </ExampleWidth>
      ),
    },
    {
      id: "toggle",
      title: "Toggle items",
      notes: [
        <><Code>pressed</Code> makes an item a toggle that stays on: bg-muted, a text-primary label and, with a leading icon, a bold icon. Several items can be on. Choosing one view out of several is a <Code>SegmentedControl</Code>.</>,
      ],
      a11y: "Each toggle has aria-pressed=\"true\" or \"false\", so its state is read with its name.",
      code: source("toggle"),
      render: (
        <ExampleWidth id="toggle">
          <FacilityFilters />
        </ExampleWidth>
      ),
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: [
        <><Code>disabled</Code> on one item (Previous on the first page) or on every item. Disabled items are skipped by Tab.</>,
      ],
      code: source("disabled"),
      render: (
        <ExampleWidth id="disabled">
          <DisabledItems />
        </ExampleWidth>
      ),
    },
    {
      id: "record-header",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Claims officer: claim header",
      notes: [
        "The actions on one claim, sm, at the end of its header row; they wrap under the title on a phone.",
      ],
      code: source("record-header"),
      render: (
        <ExampleWidth id="record-header" width="wide">
          <ClaimHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "statement-months",
      title: "Member: statement month",
      notes: [
        "Previous and Next month as icon-only items beside the month, which is read when it changes.",
      ],
      code: source("statement-months"),
      render: (
        <ExampleWidth id="statement-months">
          <StatementMonths />
        </ExampleWidth>
      ),
    },
    {
      id: "employees-toolbar",
      title: "Employer: employee list toolbar",
      notes: [
        "Import and Export beside the search: two related actions on the same list.",
      ],
      code: source("employees-toolbar"),
      render: (
        <ExampleWidth id="employees-toolbar" width="wide">
          <EmployeesToolbar />
        </ExampleWidth>
      ),
    },
    {
      id: "facility-filters",
      title: "Member: facility finder filters",
      notes: [
        "Toggles that narrow the map of health facilities, sm over the map: Open now, CBHI (community health insurance), Pharmacy.",
      ],
      code: source("toggle"),
      render: (
        <ExampleWidth id="facility-filters">
          <FacilityFilters />
        </ExampleWidth>
      ),
    },
    {
      id: "chart-lines",
      title: "Member: pension chart lines",
      notes: [
        "Show or hide each line on the pension chart; every item is a toggle, sm over the chart.",
      ],
      code: source("chart-range"),
      render: (
        <ExampleWidth id="chart-lines">
          <ChartLines />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "French and Kinyarwanda",
      notes: [
        "Longer labels widen the items: three items without icons still fit at 390. With more, use icon-only items or move rare actions to a menu.",
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated">
          <TranslatedGroups />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="button-group"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <ClaimActions />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/statements/statement-actions.tsx",
        code: usageCode,
        intro: "Use a ButtonGroup for two to five related actions that act at once on the same thing: Print and Download on a statement, Previous and Next, Zoom out and Zoom in. Name the group with aria-label.",
        guidance: [
          "Two to five items; the same size as the Buttons and fields beside the group.",
          "Every item a verb, all with an icon or none; icon-only items each with an aria-label.",
          "pressed only for a toggle that stays on (Open now); one view out of several is a SegmentedControl, an answer in a form a RadioGroup.",
          "The actions that end a form (Cancel, Submit) are separate Buttons in an ActionFooter, never a ButtonGroup.",
          "Never a primary or destructive item: a group is the Outline look. A destructive action that needs confirming opens a Modal.",
        ],
      }}
      examples={examples}
      cell={({ size, state, forced }) => (
        <ButtonGroup size={(size as ButtonGroupSize | undefined) ?? "md"} aria-label={`Zoom ${size ?? state}`}>
          <ButtonGroupItem iconOnly aria-label="Zoom out" disabled={state === "disabled"} pressed={state === "pressed" ? true : undefined} {...forced}>
            <Icon name="minus" />
          </ButtonGroupItem>
          <ButtonGroupItem iconOnly aria-label="Zoom in" disabled={state === "disabled"}>
            <Icon name="add" />
          </ButtonGroupItem>
        </ButtonGroup>
      )}
    />
  );
}
