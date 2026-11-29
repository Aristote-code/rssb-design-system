import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { Columns2 } from "./_examples/columns-2";
import { Columns3 } from "./_examples/columns-3";
import { Columns4 } from "./_examples/columns-4";
import { EmployerFigures } from "./_examples/employer-dashboard";
import { Gaps } from "./_examples/gaps";
import { MemberFigures } from "./_examples/hero";
import { EmployerServices } from "./_examples/services";
import { FiguresRw } from "./_examples/translated";

export const metadata: Metadata = { title: "Grid" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "grid", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/").trimEnd();
}

const usageCode = `import { Grid } from "@/components/ui/grid";
import { StatCard } from "@/components/ui/stat-card";

export function Figures() {
  return (
    <Grid as="ul" columns={3} aria-label="Your figures">
      <li className="grid"><StatCard icon="wallet-money" label="Contributions (RWF)" value="1,284,000" /></li>
      <li className="grid"><StatCard icon="health" label="Medical cover" value="Active" /></li>
      <li className="grid"><StatCard icon="receipt-text" label="Open claims" value="1" /></li>
    </Grid>
  );
}`;

export default function GridPage() {
  const examples: ComponentExample[] = [
    {
      id: "columns-2",
      title: "Two columns",
      notes: [<><Code>columns={"{2}"}</Code>: one column on phones, two from 640.</>],
      code: source("columns-2"),
      render: (
        <ExampleWidth id="columns-2" width="full">
          <Columns2 />
        </ExampleWidth>
      ),
    },
    {
      id: "columns-3",
      title: "Three columns",
      notes: [<>The default: one, then two from 640, three from 1024.</>],
      code: source("columns-3"),
      render: (
        <ExampleWidth id="columns-3" width="full">
          <Columns3 />
        </ExampleWidth>
      ),
    },
    {
      id: "columns-4",
      title: "Four columns",
      notes: [<><Code>columns={"{4}"}</Code>: one, two from 640, four from 1024. Never four on a phone.</>],
      code: source("columns-4"),
      render: (
        <ExampleWidth id="columns-4" width="full">
          <Columns4 />
        </ExampleWidth>
      ),
    },
    {
      id: "gaps",
      title: "Gaps",
      notes: [<><Code>gap</Code>: 16 (default) for related cards and figures, 24 for cards in a section, 32 between groups.</>],
      code: source("gaps"),
      render: (
        <ExampleWidth id="gaps" width="full">
          <Gaps />
        </ExampleWidth>
      ),
    },
    {
      id: "employer-dashboard",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Employer: this month's figures",
      notes: [<>A list of figures is <Code>as=&quot;ul&quot;</Code> with an <Code>li</Code> each; <Code>className=&quot;grid&quot;</Code> on the li makes every card as tall as the row.</>],
      code: source("employer-dashboard"),
      render: (
        <ExampleWidth id="employer-dashboard" width="full">
          <EmployerFigures />
        </ExampleWidth>
      ),
    },
    {
      id: "services",
      title: "Employer: services",
      notes: ["Cards in a section, 24 apart."],
      code: source("services"),
      render: (
        <ExampleWidth id="services" width="full">
          <EmployerServices />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda",
      notes: ["Longer labels wrap inside their card; the columns stay equal."],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="full">
          <FiguresRw />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="grid"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="full">
            <MemberFigures />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/home/figures.tsx",
        code: usageCode,
        intro: "Use a Grid for a set of like things side by side: figures, cards, services. It goes one column on phones, two from 640 and two, three or four from 1024, with a token gap, so every grid on a screen changes at the same widths.",
        guidance: [
          "A row or column of things with a gap is a flex parent with a spacing class (flex flex-col gap-16), not a Grid.",
          "Records people compare by column are a Table; label and value pairs are a DescriptionList (it has its own columns).",
          "A list of things is as=\"ul\" with an li per item.",
          "Never write grid-cols-3 or grid-cols-4 by hand: they keep their columns on a phone.",
        ],
      }}
      examples={examples}
    />
  );
}
