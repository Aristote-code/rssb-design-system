"use client";

import { useState } from "react";
import { Stepper } from "@/registry/ui/stepper";

const STEPS = [{ label: "Welcome" }, { label: "Your contributions" }, { label: "Your benefits" }, { label: "Stay safe" }];

export function DotStepsClickable() {
  const [step, setStep] = useState(1);
  return (
    <div className="flex flex-col items-center gap-12">
      <p className="m-0 text-content-bold text-primary">{STEPS[step - 1].label}</p>
      <Stepper variant="dots" current={step} onStepSelect={setStep} text={{ label: "Member app tour" }} steps={STEPS} />
    </div>
  );
}
