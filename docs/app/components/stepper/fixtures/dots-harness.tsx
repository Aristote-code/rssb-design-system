"use client";

import { useState } from "react";
import { Stepper } from "@/registry/ui/stepper";

const STEPS = [{ label: "Welcome" }, { label: "Your contributions" }, { label: "Your benefits" }, { label: "Stay safe" }];

/** variant="dots": static and pressable, for tests/stepper.test.mjs. */
export function DotsHarness() {
  const [step, setStep] = useState(2);
  return (
    <>
      <div data-case="dots">
        <Stepper variant="dots" current={2} steps={STEPS} text={{ label: "Dots" }} />
      </div>
      <div data-case="dots-clickable" className="flex items-center gap-16">
        <Stepper variant="dots" current={step} onStepSelect={setStep} steps={STEPS} text={{ label: "Dots clickable" }} />
        <output data-part="step">{step}</output>
      </div>
    </>
  );
}
