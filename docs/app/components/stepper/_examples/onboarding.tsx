"use client";

import { useState } from "react";
import { Button } from "@/registry/ui/button";
import { Icon, type IconName } from "@/registry/ui/icon";
import { Stepper } from "@/registry/ui/stepper";

const SCREENS: { label: string; title: string; body: string; icon: IconName }[] = [
  { label: "Contributions", title: "See every contribution", body: "Check what each employer paid for you, month by month.", icon: "wallet-money" },
  { label: "Claims", title: "Claim from your phone", body: "Apply for maternity leave or an injury benefit and send your documents with the camera.", icon: "document-text" },
  { label: "Pension", title: "Know your pension", body: "See how much you have saved and when you can retire.", icon: "chart" },
];

export function MemberOnboarding() {
  const [step, setStep] = useState(1);
  const screen = SCREENS[step - 1];
  const last = step === SCREENS.length;
  return (
    <div className="flex w-full flex-col items-center gap-24 rounded-xl border border-solid border-default bg-surface px-24 py-32 text-center">
      <span className="flex text-icon-brand">
        <Icon name={screen.icon} size={24} variant="bulk" />
      </span>
      <div className="flex flex-col gap-8">
        <h2 className="m-0 text-feature-bold text-primary">{screen.title}</h2>
        <p className="m-0 text-content-regular text-secondary">{screen.body}</p>
      </div>
      <Stepper variant="dots" current={step} onStepSelect={setStep} text={{ label: "Getting started" }} steps={SCREENS} />
      <div className="flex w-full flex-col gap-8">
        <Button variant="primary" size="lg" onClick={() => setStep(last ? 1 : step + 1)}>
          {last ? "Create my account" : "Next"}
        </Button>
        {!last ? (
          <Button variant="ghost" size="lg" onClick={() => setStep(SCREENS.length)}>
            Skip
          </Button>
        ) : null}
      </div>
    </div>
  );
}
