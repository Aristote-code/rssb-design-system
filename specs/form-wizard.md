# Form wizard: rules for agents

The page layout of a long form in steps: the form's title and Save and exit, a Stepper rail beside the step (above it below 1024), the current step's heading and fields, and a sticky ActionFooter with Back and Continue. Facts (props, values, tokens) are in [form-wizard.spec.json](form-wizard.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/form-wizard.tsx` to `components/ui/form-wizard.tsx` unchanged (it needs the RSSB Stepper and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";
import { FormWizard } from "@/components/ui/form-wizard";
import { Input } from "@/components/ui/input";

const steps = [{ label: "Personal details" }, { label: "Employment history" }, { label: "Review and submit" }];

export function PensionApplicationStep() {
  return (
    <FormWizard
      title="Pension application"
      steps={steps}
      current={1}
      stepTitle="Personal details"
      footer={
        <ActionFooter position="sticky">
          <Button trailingIcon="arrow-right">Continue</Button>
        </ActionFooter>
      }
    >
      <Input required label="Full name" autoComplete="name" />
    </FormWizard>
  );
}
```

## Rules

1. **For a long form taken in order:** three to six steps, one topic each. A short form stays on one page; independent sections are FormSections or Tabs.
2. **The last step is Review and submit:** one Card per section with its answers and an Edit button that calls `onStepSelect`. The main action names what is sent (Submit application).
3. **The footer is an `ActionFooter position="sticky"` with Back and Continue only:** `align="between"` with Back then Continue; on the first step Continue alone (no `align="between"`, no empty placeholder). Nothing else goes in it: no Save draft, no Save and exit, no `start`.
4. **"Save and exit" lives in the wizard's header,** through `saveExit` (one tertiary Button), on any form that takes more than a few minutes; never in the footer.
5. **Continue checks the step.** Errors go in an `ErrorSummary` at the top of the step; the step does not change.
6. **`stepTitle`** is the step's label or a question; `onStepSelect` lets completed steps go back with the answers kept.

## Good examples

### A middle step

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";
import { FormWizard } from "@/components/ui/form-wizard";
import { Input } from "@/components/ui/input";

const steps = [{ label: "Personal details" }, { label: "Employment history" }, { label: "Payment account" }, { label: "Review and submit" }];

export function EmploymentStep({ onBack, onContinue, goTo }: { onBack: () => void; onContinue: () => void; goTo: (step: number) => void }) {
  return (
    <FormWizard
      title="Pension application"
      steps={steps}
      current={2}
      onStepSelect={goTo}
      stepTitle="Employment history"
      saveExit={<Button variant="tertiary" leadingIcon="save-2">Save and exit</Button>}
      footer={
        <ActionFooter position="sticky" align="between">
          <Button variant="outline" leadingIcon="arrow-left" onClick={onBack}>Back</Button>
          <Button trailingIcon="arrow-right" onClick={onContinue}>Continue</Button>
        </ActionFooter>
      }
    >
      <Input required label="Employer name" />
    </FormWizard>
  );
}
```

### The review step

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { FormWizard } from "@/components/ui/form-wizard";

const steps = [{ label: "Claim details" }, { label: "Documents" }, { label: "Review and submit" }];

export function ReviewClaim() {
  return (
    <FormWizard
      title="Occupational injury claim"
      steps={steps}
      current={3}
      stepTitle="Review and submit"
      footer={
        <ActionFooter position="sticky" align="between">
          <Button variant="outline" leadingIcon="arrow-left">Back</Button>
          <Button>Submit claim</Button>
        </ActionFooter>
      }
    >
      <Card className="flex flex-col gap-16">
        <div className="flex items-center justify-between gap-12">
          <h3 className="m-0 text-content-bold text-primary">Claim details</h3>
          <Button size="sm" variant="outline" leadingIcon="edit" aria-label="Edit claim details">Edit</Button>
        </div>
        <DescriptionList layout="inline" aria-label="Claim details">
          <DescriptionItem label="Place">Construction site, Gasabo</DescriptionItem>
        </DescriptionList>
      </Card>
    </FormWizard>
  );
}
```

### Errors on Continue

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";
import { ErrorSummary } from "@/components/ui/error-summary";
import { FormWizard } from "@/components/ui/form-wizard";
import { Input } from "@/components/ui/input";

const steps = [{ label: "Employer details" }, { label: "Review and submit" }];

export function EmployerDetailsWithErrors() {
  return (
    <FormWizard
      title="Register an employer"
      steps={steps}
      current={1}
      stepTitle="Employer details"
      footer={
        <ActionFooter position="sticky">
          <Button trailingIcon="arrow-right">Continue</Button>
        </ActionFooter>
      }
    >
      <ErrorSummary errors={[{ target: "tin", message: "Enter the TIN, 9 digits" }]} />
      <Input required id="tin" label="TIN" inputMode="numeric" error="Enter the TIN, 9 digits" />
    </FormWizard>
  );
}
```

### Translated steps

```tsx
"use client";
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";
import { FormWizard } from "@/components/ui/form-wizard";
import { Input } from "@/components/ui/input";

const steps = [{ label: "Umwirondoro" }, { label: "Suzuma wohereze" }];

export function GusabaPansiyo() {
  return (
    <FormWizard
      title="Gusaba pansiyo"
      steps={steps}
      current={1}
      stepTitle="Umwirondoro"
      stepperText={{ label: "Intambwe zo gusaba pansiyo", stepOf: (s, n) => `Intambwe ya ${s} kuri ${n}` }}
      footer={
        <ActionFooter position="sticky">
          <Button trailingIcon="arrow-right">Komeza</Button>
        </ActionFooter>
      }
    >
      <Input required label="Amazina yombi" />
    </FormWizard>
  );
}
```

## Bad examples, with the fix

### A prop the component does not have

```tsx bad unknown-prop
import { FormWizard } from "@/components/ui/form-wizard";

export function Wizard() {
  return (
    <FormWizard title="Pension application" steps={[{ label: "Personal details" }]} current={1} activeStep={1} stepTitle="Personal details" footer={null}>
      <p>Fields</p>
    </FormWizard>
  );
}
```

Fix: the step is `current` (1-based).

### A restyled page

```tsx bad colour-literal
import { FormWizard } from "@/components/ui/form-wizard";

export function GreyWizard() {
  return (
    <FormWizard className="bg-[#f2f4f7]" title="Pension application" steps={[{ label: "Personal details" }]} current={1} stepTitle="Personal details" footer={null}>
      <p>Fields</p>
    </FormWizard>
  );
}
```

Fix: `className` is for layout only; the wizard is on `bg-surface`.

### Raw buttons in place of the footer

```tsx bad raw-element
import { FormWizard } from "@/components/ui/form-wizard";

export function RawFooter() {
  return (
    <FormWizard title="Pension application" steps={[{ label: "Personal details" }]} current={1} stepTitle="Personal details" footer={<button type="button">Continue</button>}>
      <p>Fields</p>
    </FormWizard>
  );
}
```

Fix: `footer` is an `ActionFooter position="sticky"` with RSSB Buttons.

### Save and exit in the footer (review only)

```tsx bad
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";
import { FormWizard } from "@/components/ui/form-wizard";
import { Input } from "@/components/ui/input";

export function CrowdedFooter() {
  return (
    <FormWizard
      title="Employer registration"
      steps={[{ label: "Company" }, { label: "Contacts" }, { label: "Review and submit" }]}
      current={1}
      stepTitle="Contacts"
      footer={
        <ActionFooter position="sticky" start={<Button variant="tertiary">Save and exit</Button>}>
          <Button variant="outline">Back</Button>
          <Button>Continue</Button>
        </ActionFooter>
      }
    >
      <Input required label="Contact person" />
    </FormWizard>
  );
}
```

Fix: pass Save and exit as `saveExit` (it sits in the wizard's header); the footer holds Back and Continue only, with `align="between"`.
