# Stepper: rules for agents

Shows where someone is in a form of a few steps ("Step 3 of 5: Bank account"), which steps are done, and lets them go back to a complete step. Facts (props, values, tokens) are in [stepper.spec.json](stepper.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/stepper.tsx` to `components/ui/stepper.tsx` unchanged (it needs `docs/lib/cn.ts`, `tokens.css`, the RSSB preset and the Icon files), then:

```tsx
import { Stepper } from "@/components/ui/stepper";

const steps = [{ label: "Personal details" }, { label: "Employment history" }, { label: "Bank account" }];

export function Example() {
  return <Stepper steps={steps} current={2} text={{ label: "Pension application steps" }} />;
}
```

## Which one

| What you show | Use |
|---|---|
| A form split into three to seven steps done in order | Stepper |
| Sections of a long form or report that can be filled in any order | Stepper with a `status` per step |
| Views of one record visited in any order (Details, Contributions, Claims) | Tabs |
| Where a page sits in the site | Breadcrumbs |
| A measurable task in percent (an upload) | ProgressBar |
| A claim or application that takes days | A status Badge ("In review") |

## Rules

1. **Three to seven steps.** Two steps need no stepper; more than seven means the process should be split.
2. **`current` is 1-based**, like Pagination's `page`. Steps before it are complete (a check), the step at it is current (`aria-current="step"`), steps after it upcoming. Give a step its own `status` only for sections done out of order.
3. **Labels** name the step in one to four words, sentence case: "Bank account". Never "Step 3:" in the label: the number is drawn. A step's description is a few words on what the step asks for.
4. **Going back only.** `onStepSelect` (buttons) or a step's href (links) makes complete steps interactive. The current and upcoming steps never are: people move forward with the form's Next button.
5. **Orientation.** `vertical` (default): a rail in its own column (about 220 to 240) beside the questions, inside the same card. `horizontal`: three to five short steps above a full-width form.
6. **Layout.** `auto` (default) shows "Step 2 of 5" below 640; `compact` shows it at every width (a side panel, a dialog); `full` keeps the list at every width (only when the rail has room).
7. **Name the landmark** after the process: `text={{ label: "Pension application steps" }}`. All words come from the translation files through `text`.
8. **Never restyle.** `className` is for layout only (width, margin, flex); colours, sizes and radius come from the component.
9. **Dots** (`variant="dots"`) only for a walkthrough of two to five screens whose content says where you are (onboarding, a card carousel); never for a form, which needs the step names. With `onStepSelect` every dot is a button.

## Good examples

### Pension application rail with Back and Next

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";

const steps = [{ label: "Personal details" }, { label: "Employment history" }, { label: "Bank account" }, { label: "Documents" }, { label: "Review and submit" }];

export function PensionApplication() {
  const [current, setCurrent] = useState(1);
  return (
    <div className="flex flex-col gap-24 rounded-lg border border-default bg-surface p-24 sm:flex-row">
      <Stepper steps={steps} current={current} onStepSelect={setCurrent} text={{ label: "Pension application steps" }} className="sm:w-sidenav-width sm:shrink-0" />
      <div className="flex flex-1 justify-end gap-8">
        <Button variant="outline" disabled={current === 1} onClick={() => setCurrent((c) => c - 1)}>
          Back
        </Button>
        <Button onClick={() => setCurrent((c) => c + 1)}>Next</Button>
      </div>
    </div>
  );
}
```

### Survivor's pension steps with descriptions

```tsx
import { Stepper } from "@/components/ui/stepper";

const steps = [
  { label: "Deceased member", description: "RSSB number and date of death" },
  { label: "Survivors", description: "Spouse, children and dependants" },
  { label: "Documents", description: "Death and birth certificates" },
];

export function SurvivorsPensionSteps() {
  return <Stepper steps={steps} current={2} text={{ label: "Survivor's pension steps" }} />;
}
```

### Employer registration above the form

```tsx
import { Stepper } from "@/components/ui/stepper";

const steps = [{ label: "Company details" }, { label: "Contact person" }, { label: "Employees" }, { label: "Confirm" }];

export function EmployerRegistrationSteps() {
  return <Stepper orientation="horizontal" steps={steps} current={2} text={{ label: "Employer registration steps" }} />;
}
```

### Steps as links

```tsx
import { Stepper } from "@/components/ui/stepper";

const steps = [
  { label: "Personal details", href: "/apply/personal-details" },
  { label: "Employment history", href: "/apply/employment" },
  { label: "Bank account", href: "/apply/bank-account" },
];

export function LinkedSteps() {
  return <Stepper steps={steps} current={3} text={{ label: "Pension application steps" }} />;
}
```

### Investigation sections done in any order

```tsx
import { Stepper } from "@/components/ui/stepper";

const steps = [
  { label: "Incident", status: "complete" as const },
  { label: "Witnesses", status: "upcoming" as const },
  { label: "Medical report", status: "complete" as const },
  { label: "Findings" },
];

export function InvestigationSections() {
  return <Stepper layout="full" steps={steps} current={4} text={{ label: "Investigation report sections" }} />;
}
```

### Compact on a phone screen

```tsx
import { Stepper } from "@/components/ui/stepper";

const steps = [{ label: "Eligibility" }, { label: "Monthly amount" }, { label: "Payment method" }];

export function VoluntarySavingSteps() {
  return <Stepper layout="compact" steps={steps} current={2} text={{ label: "Voluntary contribution steps" }} />;
}
```

### Dots for a walkthrough

```tsx
"use client";

import { useState } from "react";
import { Stepper } from "@/components/ui/stepper";

const SCREENS = [{ label: "Contributions" }, { label: "Claims" }, { label: "Pension" }];

export function OnboardingDots() {
  const [step, setStep] = useState(1);
  return <Stepper variant="dots" current={step} onStepSelect={setStep} text={{ label: "Getting started" }} steps={SCREENS} />;
}
```

## Bad examples, with the fix

### Restyled with a literal colour

```tsx bad colour-literal
import { Stepper } from "@/components/ui/stepper";

export function Restyled() {
  return <Stepper className="bg-[#3725c7]" steps={[{ label: "Details" }, { label: "Confirm" }]} current={1} />;
}
```

Fix: leave the colours to the component; `className` is for layout only.

### A size the component does not have

```tsx bad unknown-prop
import { Stepper } from "@/components/ui/stepper";

export function Large() {
  return <Stepper size="lg" steps={[{ label: "Details" }, { label: "Confirm" }]} current={1} />;
}
```

Fix: the Stepper has one size. Use only the props in [stepper.spec.json](stepper.spec.json).

### A made-up orientation value

```tsx bad unknown-value
import { Stepper } from "@/components/ui/stepper";

export function Row() {
  return <Stepper orientation="row" steps={[{ label: "Details" }, { label: "Confirm" }]} current={1} />;
}
```

Fix: `orientation="horizontal"`.

### Tabs drawn as steps

Review only: a member's profile with Details, Contributions and Claims, visited in any order, drawn as a Stepper. Fix: use Tabs; a Stepper is for a process done in order.
