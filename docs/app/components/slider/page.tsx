import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { ContributionRate } from "./_examples/hero";
import { AgeRange } from "./_examples/range";
import { WithInput } from "./_examples/with-input";
import { RangeInput } from "./_examples/range-input";
import { Tooltip } from "./_examples/tooltip";
import { Steps } from "./_examples/steps";
import { States } from "./_examples/states";
import { EmployerSalary } from "./_examples/employer-salary";
import { OfficerFilter } from "./_examples/officer-filter";
import { Translated } from "./_examples/translated";

export const metadata: Metadata = { title: "Slider" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "slider", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = `import { Slider } from "@/components/ui/slider";

export function VoluntaryRate({ rate, onChange }: { rate: number; onChange: (rate: number) => void }) {
  return (
    <Slider
      label="Voluntary contribution rate"
      value={rate}
      onValueChange={(v) => onChange(v as number)}
      min={0}
      max={20}
      step={0.5}
      formatValue={(v) => \`\${v}%\`}
      input
      unit="%"
      required
    />
  );
}`;

export default function SliderPage() {
  const examples: ComponentExample[] = [
    { id: "range", title: "Range", notes: ["A pair as the value gives two thumbs. They cannot cross; Home and End stop at the other thumb."], code: source("range"), render: block("range", "field", <AgeRange />) },
    { id: "with-input", title: "With a number field", notes: ["input puts a field beside the track for the exact figure. What is typed applies on Enter or when focus leaves, snapped to the step."], code: source("with-input"), render: block("with-input", "field", <WithInput />) },
    { id: "range-input", title: "Range with fields", notes: ["A field at each end, named Minimum and Maximum after the label."], code: source("range-input"), render: block("range-input", "field", <RangeInput />) },
    { id: "tooltip", title: "Value over the thumb", notes: ["valueLabel=\"tooltip\" floats the value over each thumb, for a slider without a label line of its own value."], code: source("tooltip"), render: block("tooltip", "field", <Tooltip />) },
    { id: "steps", title: "Steps and marks", notes: ["A dot at each step when there are few; labels only at the ends."], code: source("steps"), render: block("steps", "field", <Steps />) },
    { id: "states", title: "Error and disabled", notes: ["The error replaces the hint. A disabled slider keeps its hint to say why."], code: source("states"), render: block("states", "field", <States />) },
    { id: "employer-salary", section: { id: "rssb-screens", title: "RSSB screens" }, title: "Employer: filter by salary", notes: ["onValueCommit filters once the drag ends, not on every move."], code: source("employer-salary"), render: block("employer-salary", "field", <EmployerSalary />) },
    { id: "officer-filter", title: "Claims officer: days waiting", notes: ["Marks name the points that matter."], code: source("officer-filter"), render: block("officer-filter", "field", <OfficerFilter />) },
    { id: "translated", title: "French", notes: ["Every word comes from text and label; the fields take the unit."], code: source("translated"), render: block("translated", "field", <Translated />) },
  ];

  return (
    <ComponentDocPage
      id="slider"
      hero={{ code: source("hero"), render: block("hero", "field", <ContributionRate />) }}
      usage={{
        path: "/app/contributions/voluntary-rate.tsx",
        code: usageCode,
        intro: "Use a slider when the position on a scale matters more than the exact figure: a rate, an age range in a filter, a distance. Add the number field when people need an exact figure; use an Input or AmountInput alone when they always know it.",
        guidance: [
          "Name what is set and its unit in the label; formatValue says the unit on screen and to screen readers.",
          "Show the value: at the end of the label line, over the thumb, or in the number field.",
          "Keep the scale short enough that one step is reachable by dragging; add the number field for fine steps.",
          "In a filter, act on onValueCommit, not on every move.",
          "Never use a slider for a money amount people must type exactly, or for a choice between named options (use Radio or SegmentedControl).",
        ],
      }}
      examples={examples}
    />
  );
}
