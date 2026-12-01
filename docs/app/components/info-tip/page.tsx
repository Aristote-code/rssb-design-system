import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { SalaryField } from "./_examples/field";
import { MonthlyContribution } from "./_examples/hero";
import { Places } from "./_examples/places";
import { PenaltyExplained } from "./_examples/popover";

export const metadata: Metadata = { title: "Info tip" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "info-tip", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();
}

const usageCode = `import { InfoTip } from "@/components/ui/info-tip";
import { StatCard } from "@/components/ui/stat-card";

export function Savings({ amount }: { amount: string }) {
  return (
    <StatCard
      label="Pension savings (RWF)"
      info={<InfoTip label="About pension savings" content="All you and your employers have paid in, with interest" />}
      value={amount}
    />
  );
}`;

export default function InfoTipPage() {
  const examples: ComponentExample[] = [
    {
      id: "field",
      title: "In a field",
      notes: [
        "The hint under the control comes first: it says what to enter, and it is always there. The info mark after the label is a second, optional layer: why we ask, how the figure is used. Never put what the person needs in order to answer only behind it.",
        "Field, Input and AmountInput take it as info.",
      ],
      code: source("field"),
      render: (
        <ExampleWidth id="field" width="form">
          <SalaryField />
        </ExampleWidth>
      ),
    },
    {
      id: "popover",
      title: "A sentence or more",
      notes: ['mode="popover" opens a Popover on a press, with a title and an arrow: for a sentence or more, a list or a link. mode decides, never the length of the words.'],
      a11y: "Enter or Space opens it; Escape, a press outside or Tab out closes it and focus returns to the mark.",
      code: source("popover"),
      render: (
        <ExampleWidth id="popover">
          <PenaltyExplained />
        </ExampleWidth>
      ),
    },
    {
      id: "places",
      title: "Its other places",
      notes: ["After a StatCard's label, a DescriptionList term and a Table heading (info on each). In a heading it sits outside the sort button."],
      code: source("places"),
      render: (
        <ExampleWidth id="places" width="full">
          <Places />
        </ExampleWidth>
      ),
    },
  ];
  return (
    <ComponentDocPage
      id="info-tip"
      hero={{ code: source("hero"), render: <MonthlyContribution /> }}
      usage={{
        path: "/app/savings.tsx",
        code: usageCode,
        intro: "A small info mark after a label, a figure, a term or a column heading that opens a few words (a tooltip) or a sentence (a pop-over) of optional explanation.",
        guidance: [
          "The hint under the control is the first choice; the info mark is a second layer for how a figure is worked out or what a term means.",
          "Never the only place a required instruction lives.",
          "Name it by what it explains: \"About monthly contribution\".",
          "tooltip for a few plain words; popover for a sentence or more, a list or a link.",
        ],
      }}
      examples={examples}
    />
  );
}
