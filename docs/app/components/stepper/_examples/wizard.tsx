"use client";

import { useState } from "react";
import { Button } from "@/registry/ui/button";
import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Personal details" },
  { label: "Employment history" },
  { label: "Bank account" },
  { label: "Documents" },
  { label: "Review and submit" },
];

export function PensionApplicationWizard() {
  const [current, setCurrent] = useState(2);
  const step = steps[current - 1];
  return (
    <div className="flex w-full flex-col gap-24 rounded-lg border border-default bg-surface p-16 sm:flex-row sm:p-24">
      <Stepper steps={steps} current={current} onStepSelect={setCurrent} text={{ label: "Pension application form steps" }} className="sm:w-sidenav-width sm:shrink-0" />
      <section aria-labelledby="wizard-step-title" className="flex min-w-0 flex-1 flex-col gap-16">
        <h3 id="wizard-step-title" className="text-feature-bold text-primary">
          {step.label}
        </h3>
        <p className="text-content-regular text-secondary">The questions of this step go here.</p>
        <div className="flex flex-wrap justify-end gap-8 border-t border-default pt-16">
          <Button variant="outline" disabled={current === 1} onClick={() => setCurrent((c) => c - 1)}>
            Back
          </Button>
          <Button onClick={() => setCurrent((c) => Math.min(steps.length, c + 1))}>{current === steps.length ? "Submit application" : "Next"}</Button>
        </div>
      </section>
    </div>
  );
}
