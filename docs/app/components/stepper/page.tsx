import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { StepsAtEveryWidth } from "./_examples/auto";
import { GoBackToAStep } from "./_examples/clickable";
import { CompactSteps } from "./_examples/compact";
import { FuneralGrantSteps } from "./_examples/descriptions";
import { SurvivorsPensionSteps } from "./_examples/survivors";
import { DeclarationSteps } from "./_examples/horizontal";
import { EmployerRegistrationSteps } from "./_examples/employer-registration";
import { ClaimSteps } from "./_examples/horizontal-descriptions";
import { OccupationalHazardInvestigation } from "./_examples/investigation";
import { StepsAsLinks } from "./_examples/links";
import { StepsInFrench } from "./_examples/long-labels";
import { MaternityLeaveClaim } from "./_examples/maternity";
import { PhoneChangeSteps } from "./_examples/no-descriptions";
import { BankAccountChangeSteps } from "./_examples/bank-account";
import { InvestigationSections } from "./_examples/out-of-order";
import { StepStates } from "./_examples/states";
import { VerticalSteps } from "./_examples/vertical";
import { VoluntaryContributionSignUp } from "./_examples/voluntary";
import { PensionApplicationWizard } from "./_examples/wizard";
import { PensionApplicationSteps } from "./_examples/hero";
import { DotSteps } from "./_examples/dots";
import { DotStepsClickable } from "./_examples/dots-clickable";
import { MemberOnboarding } from "./_examples/onboarding";

export const metadata: Metadata = { title: "Stepper" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "stepper", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();
}

const usageCode = `import { Stepper } from "@/components/ui/stepper";

const steps = [
  { label: "Personal details" },
  { label: "Employment history" },
  { label: "Bank account" },
  { label: "Documents" },
  { label: "Review and submit" },
];

export function ApplicationSteps({ step, onBack }: { step: number; onBack: (step: number) => void }) {
  return <Stepper steps={steps} current={step} onStepSelect={onBack} text={{ label: "Pension application steps" }} />;
}`;

export default function StepperPage() {
  const examples: ComponentExample[] = [
    {
      id: "vertical",
      title: "Vertical",
      notes: ["The default: a rail of rows beside the form, inside the same card. The current row sits on bg-primary-subtle with its number on bg-primary; rows are 40 tall, 4 apart, radius-md. Give the rail its own column of about 220 to 240."],
      a11y: `A nav landmark named by text.label holds an ordered list; the current step has aria-current="step".`,
      code: source("vertical"),
      render: (
        <ExampleWidth id="vertical" width="field">
          <VerticalSteps />
        </ExampleWidth>
      ),
    },
    {
      id: "horizontal",
      title: "Horizontal",
      notes: ["The steps in a row above the form, joined by a line: green after a complete step, border-default after the others. For three to five short steps where the form needs the full width."],
      code: source("horizontal"),
      render: (
        <ExampleWidth id="horizontal" width="wide">
          <DeclarationSteps />
        </ExampleWidth>
      ),
    },
    {
      id: "horizontal-descriptions",
      title: "Horizontal with descriptions",
      notes: ["A description under each label says what the step asks for. Keep it to a few words: it wraps under the label."],
      code: source("horizontal-descriptions"),
      render: (
        <ExampleWidth id="horizontal-descriptions" width="wide">
          <ClaimSteps />
        </ExampleWidth>
      ),
    },
    {
      id: "states",
      title: "Step states",
      notes: ["Complete: a check in text-success and the label in text-secondary. Current: the number on bg-primary, the label in caption-bold text-primary, the row on bg-primary-subtle. Upcoming: the number on bg-muted, the label in text-muted."],
      a11y: `Complete and upcoming steps add their state after the label for screen readers ("Completed", "Not started"); the current step is announced by aria-current. The colour is never the only cue: the check, the number and the weight change too.`,
      code: source("states"),
      render: (
        <ExampleWidth id="states" width="field">
          <StepStates />
        </ExampleWidth>
      ),
    },
    {
      id: "descriptions",
      title: "With descriptions",
      notes: ["One short line under each label. The indicator lines up with the label's first line."],
      code: source("descriptions"),
      render: (
        <ExampleWidth id="descriptions" width="field">
          <FuneralGrantSteps />
        </ExampleWidth>
      ),
    },
    {
      id: "no-descriptions",
      title: "Labels only",
      notes: ["Labels alone when they say enough. Here the first step is current, so nothing is complete yet."],
      code: source("no-descriptions"),
      render: (
        <ExampleWidth id="no-descriptions" width="field">
          <PhoneChangeSteps />
        </ExampleWidth>
      ),
    },
    {
      id: "clickable",
      title: "Go back to a complete step",
      notes: ["With onStepSelect, complete steps become buttons: press one to go back and change an answer. The current step and the steps after it are never interactive: people move forward with the form's Next button."],
      a11y: `Complete steps are buttons in the tab order, named by their label and "Completed"; Enter and Space press them. A focus ring shows on the row.`,
      code: source("clickable"),
      render: (
        <ExampleWidth id="clickable" width="field">
          <GoBackToAStep />
        </ExampleWidth>
      ),
    },
    {
      id: "links",
      title: "Steps as links",
      notes: ["Give a complete step an href when each step has its own address: it becomes a link, so Back and a shared URL work. href on the current or an upcoming step is ignored."],
      code: source("links"),
      render: (
        <ExampleWidth id="links" width="field">
          <StepsAsLinks />
        </ExampleWidth>
      ),
    },
    {
      id: "auto",
      title: "Responsive (auto)",
      notes: ['layout="auto" (the default) shows the list from 640 up and the compact form below it. Narrow the window to see it change.'],
      code: source("auto"),
      render: (
        <ExampleWidth id="auto" width="wide">
          <StepsAtEveryWidth />
        </ExampleWidth>
      ),
    },
    {
      id: "compact",
      title: "Compact",
      notes: ['"Step 2 of 5", the current step\'s label and description, and a segmented bar: one segment per step, bg-progress up to the current step. layout="compact" shows it at every width: in a side panel, a dialog or a phone screen.'],
      a11y: `The position and label are one element with aria-current="step"; the bar is hidden from screen readers.`,
      code: source("compact"),
      render: (
        <ExampleWidth id="compact" width="field">
          <CompactSteps />
        </ExampleWidth>
      ),
    },
    {
      id: "dots",
      title: "Dots",
      notes: ['variant="dots": a row of 8 dots for a walkthrough of a few screens, the current one a 24 wide bar in bg-primary (shape as well as colour). The labels are read, not shown: "Your contributions, step 2 of 4".'],
      a11y: 'A nav landmark named by text.label with an ordered list; the current dot carries aria-current="step".',
      code: source("dots"),
      render: (
        <ExampleWidth id="dots">
          <DotSteps />
        </ExampleWidth>
      ),
    },
    {
      id: "dots-clickable",
      title: "Dots people can press",
      notes: ["With onStepSelect every dot but the current one is a button in a 24 target, so a walkthrough can go forward or back. Show the step's content beside the dots; the dots alone say nothing."],
      a11y: 'Each dot button is named by its step: "Stay safe, step 4 of 4". Tab moves through them; Enter or Space selects.',
      code: source("dots-clickable"),
      render: (
        <ExampleWidth id="dots-clickable">
          <DotStepsClickable />
        </ExampleWidth>
      ),
    },
    {
      id: "out-of-order",
      title: "Sections done out of order",
      notes: ["A section list where people can fill sections in any order: give each step its own status. The step at current is the one on screen."],
      code: source("out-of-order"),
      render: (
        <ExampleWidth id="out-of-order" width="field">
          <InvestigationSections />
        </ExampleWidth>
      ),
    },
    {
      id: "long-labels",
      title: "Long labels",
      notes: ["Labels and descriptions from the translation files wrap inside the row; the indicator keeps its place by the first line. Pass the words in text."],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="field">
          <StepsInFrench />
        </ExampleWidth>
      ),
    },
    {
      id: "wizard",
      title: "Pension application form",
      notes: ['The stepper as a rail inside the form\'s card, with Back and Next under the questions. Press Next and Back, or a complete step. Below 640 the rail turns into "Step 2 of 5" above the questions.'],
      code: source("wizard"),
      render: (
        <ExampleWidth id="wizard" width="wide">
          <PensionApplicationWizard />
        </ExampleWidth>
      ),
    },
    {
      id: "survivors",
      title: "Survivor's pension",
      notes: ["A back-office officer records a survivor's pension in four steps; the description says what each step needs."],
      code: source("survivors"),
      render: (
        <ExampleWidth id="survivors" width="field">
          <SurvivorsPensionSteps />
        </ExampleWidth>
      ),
    },
    {
      id: "investigation",
      title: "Occupational hazard investigation",
      notes: ["An inspector's investigation report, one step per section, with the evidence each needs."],
      code: source("investigation"),
      render: (
        <ExampleWidth id="investigation" width="field">
          <OccupationalHazardInvestigation />
        </ExampleWidth>
      ),
    },
    {
      id: "employer-registration",
      title: "Employer registration",
      notes: ["An employer registers in four short steps above a full-width form."],
      code: source("employer-registration"),
      render: (
        <ExampleWidth id="employer-registration" width="wide">
          <EmployerRegistrationSteps />
        </ExampleWidth>
      ),
    },
    {
      id: "maternity",
      title: "Maternity leave claim",
      notes: ["The last step of a claim: everything before it is complete."],
      code: source("maternity"),
      render: (
        <ExampleWidth id="maternity" width="wide">
          <MaternityLeaveClaim />
        </ExampleWidth>
      ),
    },
    {
      id: "voluntary",
      title: "Voluntary contribution sign-up",
      notes: ["A member signs up for voluntary saving on a phone: the compact form at every width keeps the questions high on the screen."],
      code: source("voluntary"),
      render: (
        <ExampleWidth id="voluntary" width="field">
          <VoluntaryContributionSignUp />
        </ExampleWidth>
      ),
    },
    {
      id: "onboarding",
      title: "Member app onboarding",
      notes: ["Three screens before the member creates an account: the dots under the words, Next and Skip under them."],
      code: source("onboarding"),
      render: (
        <ExampleWidth id="onboarding" width="form">
          <MemberOnboarding />
        </ExampleWidth>
      ),
    },
    {
      id: "bank-account",
      title: "Changing a bank account",
      notes: ["A member changes the account their pension is paid to: three short steps, labels only."],
      code: source("bank-account"),
      render: (
        <ExampleWidth id="bank-account" width="field">
          <BankAccountChangeSteps />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="stepper"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="field">
            <PensionApplicationSteps />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/pension/apply/steps.tsx",
        code: usageCode,
        intro: (
          <>
            Where someone is in a form of a few steps and which steps are done. A vertical rail beside the form by default, a row above it with{" "}
            <Code>orientation=&quot;horizontal&quot;</Code>, and &quot;Step 2 of 5&quot; on a phone.
          </>
        ),
        guidance: [
          "Three to seven steps. Two steps need no stepper; more than seven means the process should be split.",
          'Labels name the step in one to four words, sentence case: "Bank account", not "Step 3: enter your bank account details".',
          "current is 1-based. Steps before it show a check, steps after it their number.",
          "Let people go back: onStepSelect (or href) makes complete steps interactive. Moving forward is the form's Next button, never an upcoming step.",
          "Vertical in a back-office form with a rail column; horizontal for three to five short steps above a full-width form; compact in a side panel or on a phone.",
          'Name the landmark after the process: text={{ label: "Pension application steps" }}.',
          "Never a stepper for page navigation (use Tabs or Side navigation) or for a claim's progress over days (use a status Badge).",
          'variant="dots" only for a walkthrough of two to five screens (onboarding, a card carousel) whose content says where you are; never for a form, which needs the step names.',
        ],
      }}
      examples={examples}
    />
  );
}
