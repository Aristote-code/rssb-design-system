import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { Eligible } from "./_examples/eligible";
import { AddEmployee } from "./_examples/employer";
import { CheckCover } from "./_examples/hero";
import { Ineligible } from "./_examples/ineligible";
import { Invalid } from "./_examples/invalid";
import { Loading } from "./_examples/loading";
import { NotFound } from "./_examples/not-found";
import { PensionEligibility } from "./_examples/pension";
import { Translated } from "./_examples/translated";

export const metadata: Metadata = { title: "Lookup and confirm" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "lookup", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = "import { Button } from \"@/components/ui/button\";\nimport { Lookup, LookupResult } from \"@/components/ui/lookup\";\n\nexport function CheckCover({ result, loading, onLookup }: Props) {\n  return (\n    <Lookup label=\"National ID or RSSB number\" loading={loading} onLookup={onLookup}>\n      {result?.status === \"eligible\" && (\n        <LookupResult\n          status=\"eligible\"\n          name={result.member.name}\n          meta={`RSSB number ${result.member.rssbNumber}`}\n          eligibility={{ title: \"Medical cover is active\", description: result.coverText }}\n          actions={<Button leadingIcon=\"tick-circle\">Confirm visit</Button>}\n        />\n      )}\n    </Lookup>\n  );\n}";

export default function LookupPage() {
  const examples: ComponentExample[] = [
    { id: "eligible", title: "Eligible", notes: ["Found and able to go ahead: the member's summary with a success Badge, the details, a success Alert saying what is covered, then Confirm."], code: source("eligible"), render: block("eligible", "form", <Eligible />) },
    { id: "ineligible", title: "Not eligible", notes: ["Found but not able to go ahead: a warning Badge and Alert say why and what to do. The way out replaces Confirm; never a disabled Confirm."], code: source("ineligible"), render: block("ineligible", "form", <Ineligible />) },
    { id: "not-found", title: "Not found", notes: ["Nothing matches: say the number back and how to check it; Try again, and Register member when the person may be new."], code: source("not-found"), render: block("not-found", "form", <NotFound />) },
    { id: "loading", title: "Loading", notes: ["While the lookup runs, a skeleton of the panel; the Look up Button shows loading."], code: source("loading"), render: block("loading", "form", <Loading />) },
    { id: "invalid", title: "Invalid number", notes: ["An empty or malformed number is the field's own error, under the field; no lookup runs."], code: source("invalid"), render: block("invalid", "form", <Invalid />) },
    { id: "employer", section: { id: "rssb-screens", title: "RSSB screens" }, title: "Employer: add an employee", notes: ["The employer looks the person up by National ID before adding them, so the right RSSB number goes on the payroll."], code: source("employer"), render: block("employer", "form", <AddEmployee />) },
    { id: "pension", title: "Officer: pension eligibility", notes: ["Not yet eligible: the Alert gives the months still missing and the other route (a lump sum)."], code: source("pension"), render: block("pension", "form", <PensionEligibility />) },
    { id: "translated", title: "French", notes: ["Longer words in the label, the Button and the Badge; below 640 the Button goes under the field, full width."], code: source("translated"), render: block("translated", "form", <Translated />) },
  ];

  return (
    <ComponentDocPage
      id="lookup"
      hero={{ code: source("hero"), render: block("hero", "form", <CheckCover />) }}
      usage={{
        path: "/app/facility/check-cover.tsx",
        code: usageCode,
        intro: "Use lookup and confirm when someone must find one exact record by its number and check it before acting: a facility checking cover, an employer adding an employee, an officer opening a case.",
        guidance: ["One field that takes the number people have in hand; say the formats in the hint.", "A malformed number is a field error; a number that matches nothing is a not-found result.", "Eligibility is in words twice: the Badge and the Alert. Say why, and what to do next.", "Confirm only for an eligible result; an ineligible one offers the way out instead.", "After Confirm, say what happened (Visit confirmed) and offer Check another member."],
      }}
      examples={examples}
    />
  );
}
