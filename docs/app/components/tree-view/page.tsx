import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { ReportAreas } from "./_examples/hero";
import { Single } from "./_examples/single";
import { Browse } from "./_examples/browse";
import { Lazy } from "./_examples/lazy";
import { Sizes } from "./_examples/sizes";
import { EmployerBranches } from "./_examples/employer-branches";
import { Translated } from "./_examples/translated";

export const metadata: Metadata = { title: "Tree view" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "tree-view", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = `import { TreeView } from "@/components/ui/tree-view";
import { rwandaAreas } from "@/lib/areas";

export function ReportAreas({ selected, onChange }: { selected: string[]; onChange: (ids: string[]) => void }) {
  return <TreeView label="Areas covered by the report" items={rwandaAreas} selectionMode="multiple" selected={selected} onSelectedChange={onChange} />;
}`;

export default function TreeViewPage() {
  const examples: ComponentExample[] = [
    { id: "single", title: "Single choice", notes: ["selectionMode=\"single\": one item chosen, on the Selected rows fill."], code: source("single"), render: block("single", "field", <Single />) },
    { id: "browse", title: "Open and close only", notes: ["selectionMode=\"none\" (default): a press or Enter opens and closes; the icons say what each item is."], code: source("browse"), render: block("browse", "field", <Browse />) },
    { id: "lazy", title: "Children that load", notes: ["hasChildren with onLoadChildren: a Spinner row while they load, the error with Try again when it fails (Northern Province fails once)."], code: source("lazy"), render: block("lazy", "field", <Lazy />) },
    { id: "sizes", title: "Sizes", notes: ["sm 36 rows for a dense desktop panel; md 40 (default) everywhere else."], code: source("sizes"), render: block("sizes", "form", <Sizes />) },
    { id: "employer-branches", section: { id: "rssb-screens", title: "RSSB screens" }, title: "Employer: branches in a declaration", notes: ["A disabled item says why in its description."], code: source("employer-branches"), render: block("employer-branches", "field", <EmployerBranches />) },
    { id: "translated", title: "French", notes: ["Area names stay as they are; every other word comes from text."], code: source("translated"), render: block("translated", "field", <Translated />) },
  ];

  return (
    <ComponentDocPage
      id="tree-view"
      hero={{ code: source("hero"), render: block("hero", "field", <ReportAreas />) }}
      usage={{
        path: "/app/reports/report-areas.tsx",
        code: usageCode,
        intro: "Use a tree view for a hierarchy people open level by level: Rwanda's provinces, districts, sectors and cells, a claim's folders, an employer's branches. For one level, use a CheckboxGroup or a Select; to pick one place from a long list, a Combobox with search is faster.",
        guidance: [
          "Name the tree with label; name each item as people know it (the official area names).",
          "Use multiple when people pick areas: ticking a parent ticks everything under it, and a partly ticked parent shows mixed.",
          "Load deep levels with onLoadChildren rather than sending the whole country at once.",
          "Put a long tree in a ScrollArea with a border; keep the levels open that matter.",
          "Disable an item only with a description that says why.",
        ],
      }}
      examples={examples}
    />
  );
}
