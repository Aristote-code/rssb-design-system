import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { MonthlyDeclaration } from "./_examples/declaration";
import { FirstStep } from "./_examples/first-step";
import { PensionApplication } from "./_examples/hero";
import { ReviewStep } from "./_examples/review";
import { Translated } from "./_examples/translated";
import { WithErrors } from "./_examples/with-errors";

export const metadata: Metadata = { title: "Form wizard" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "form-wizard", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = "import { ActionFooter } from \"@/components/ui/action-footer\";\nimport { Button } from \"@/components/ui/button\";\nimport { FormWizard } from \"@/components/ui/form-wizard\";\n\nexport function PensionApplication({ step, setStep, steps, children }: Props) {\n  return (\n    <FormWizard\n      title=\"Pension application\"\n      steps={steps}\n      current={step}\n      onStepSelect={setStep}\n      stepTitle={steps[step - 1].label}\n      saveExit={<Button variant=\"tertiary\" leadingIcon=\"save-2\">Save and exit</Button>}\n      footer={\n        <ActionFooter position=\"sticky\" align=\"between\">\n          <Button variant=\"outline\" leadingIcon=\"arrow-left\" onClick={() => setStep(step - 1)}>Back</Button>\n          <Button trailingIcon=\"arrow-right\" onClick={() => setStep(step + 1)}>Continue</Button>\n        </ActionFooter>\n      }\n    >\n      {children}\n    </FormWizard>\n  );\n}";

export default function FormWizardPage() {
  const examples: ComponentExample[] = [
    { id: "first-step", title: "First step", notes: ["The first step has no Back: the footer holds Continue alone, at the end."], code: source("first-step"), render: block("first-step", "full", <FirstStep />) },
    { id: "with-errors", title: "Errors on Continue", notes: ["Continue checks the step. Errors go in an ErrorSummary at the top of the step, each linked to its field, and the step stays."], a11y: "Focus the ErrorSummary when it appears, so its heading and list are read first.", code: source("with-errors"), render: block("with-errors", "full", <WithErrors />) },
    { id: "review", title: "Review step", notes: ["The last step shows every answer: one Card per section with an Edit button that goes back to its step. The main action names what is sent: Submit claim."], code: source("review"), render: block("review", "full", <ReviewStep />) },
    { id: "declaration", section: { id: "rssb-screens", title: "RSSB screens" }, title: "Employer: monthly declaration", notes: ["A long payroll keeps Save and exit in the header, so the employer can finish later; the description says when it is due."], code: source("declaration"), render: block("declaration", "full", <MonthlyDeclaration />) },
    { id: "translated", title: "Kinyarwanda", notes: ["Longer step names wrap inside the rail; below 640 the compact Stepper shows “Intambwe ya 1 kuri 4”."], code: source("translated"), render: block("translated", "full", <Translated />) },
  ];

  return (
    <ComponentDocPage
      id="form-wizard"
      hero={{ code: source("hero"), render: block("hero", "full", <PensionApplication />) }}
      usage={{
        path: "/app/pension/apply/page.tsx",
        code: usageCode,
        intro: "Use a form wizard for a long form that splits into a few steps people take in order: a pension application, an employer registration, a claim. Three to six steps; a short form stays on one page.",
        guidance: ["Three to six steps, each one topic; the last is always Review and submit.", "Save and exit on every step of a form that takes more than a few minutes.", "Continue checks the step; errors stay on the step in an ErrorSummary.", "Completed steps in the Stepper go back to change an answer; the answers already given are kept.", "The main action of the last step names what is sent: Submit application, Submit claim."],
      }}
      examples={examples}
    />
  );
}
