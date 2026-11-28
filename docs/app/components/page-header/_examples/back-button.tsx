"use client";

import { useState } from "react";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

const STEPS = ["Your bank", "Account number", "Check and confirm"];

export function ChangeBankAccountFlow() {
  const [step, setStep] = useState(1);
  return (
    <div className="flex w-full flex-col gap-24">
      <PageHeader
        titleAs="h2"
        divider={false}
        onBack={step > 1 ? () => setStep(step - 1) : undefined}
        backLabel={step > 1 ? STEPS[step - 2] : undefined}
        title={STEPS[step - 1]}
        description={`Step ${step} of ${STEPS.length}: where your pension is paid.`}
      />
      <Button variant="primary" size="lg" className="self-start" onClick={() => setStep(step < STEPS.length ? step + 1 : 1)}>
        {step < STEPS.length ? "Continue" : "Start again"}
      </Button>
    </div>
  );
}
