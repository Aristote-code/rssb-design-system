"use client";

import * as React from "react";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { FormSection } from "@/registry/ui/form-section";
import { FormWizard } from "@/registry/ui/form-wizard";
import { Input } from "@/registry/ui/input";
import { Radio, RadioGroup } from "@/registry/ui/radio";

const steps = [
  { label: "Personal details", description: "Name, ID and contact" },
  { label: "Employment history", description: "Your last employer" },
  { label: "Payment account", description: "Where we pay your pension" },
  { label: "Review and submit" },
];

/* A pension application in four steps, with Save and exit and a review step. */
export function PensionApplication() {
  const [step, setStep] = React.useState(1);
  const [saved, setSaved] = React.useState(false);
  const last = step === steps.length;

  return (
    <FormWizard
      title="Pension application"
      description={saved ? "Saved. You can come back to it from your applications." : "Old-age pension, member 10467015E"}
      steps={steps}
      current={step}
      onStepSelect={setStep}
      stepTitle={steps[step - 1].label}
      stepDescription={last ? "Check your answers before you send the application." : undefined}
      saveExit={
        <Button variant="tertiary" leadingIcon="save-2" onClick={() => setSaved(true)}>
          Save and exit
        </Button>
      }
      stepperText={{ label: "Pension application steps" }}
      footer={
        <ActionFooter position="sticky" align={step > 1 ? "between" : "end"}>
          {step > 1 ? (
            <Button variant="outline" leadingIcon="arrow-left" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          ) : null}
          {last ? <Button>Submit application</Button> : <Button trailingIcon="arrow-right" onClick={() => setStep(step + 1)}>Continue</Button>}
        </ActionFooter>
      }
    >
      {step === 1 && (
        <FormSection title="About you" layout="stacked">
          <Input required label="Full name" defaultValue="Kamikazi Eliane" autoComplete="name" />
          <Input required label="National ID" defaultValue="1195880023450022" inputMode="numeric" />
          <Input required label="Phone number" type="tel" defaultValue="0788 123 456" autoComplete="tel" />
        </FormSection>
      )}
      {step === 2 && (
        <FormSection title="Last employer" layout="stacked">
          <Input required label="Employer name" defaultValue="Umucyo Builders Ltd" />
          <Input required label="Date you left" hint="For example, 31 10 2026" defaultValue="31 10 2026" />
        </FormSection>
      )}
      {step === 3 && (
        <RadioGroup required legend="How should we pay you?" defaultValue="bank" name="payment">
          <Radio value="bank" label="Bank account" description="Bank of Kigali, account ending 4412" />
          <Radio value="momo" label="Mobile money" description="MTN MoMo, 0788 123 456" />
        </RadioGroup>
      )}
      {last && (
        <div className="flex flex-col gap-16">
          {[
            { title: "Personal details", n: 1, items: [["Full name", "Kamikazi Eliane"], ["National ID", "1195880023450022"], ["Phone number", "0788 123 456"]] },
            { title: "Employment history", n: 2, items: [["Employer", "Umucyo Builders Ltd"], ["Date you left", "31 October 2026"]] },
            { title: "Payment account", n: 3, items: [["Paid to", "Bank of Kigali, account ending 4412"]] },
          ].map((s) => (
            <Card key={s.n} className="flex flex-col gap-16">
              <div className="flex items-center justify-between gap-12">
                <h3 className="m-0 text-content-bold text-primary">{s.title}</h3>
                <Button size="sm" variant="outline" leadingIcon="edit" aria-label={`Edit ${s.title.toLowerCase()}`} onClick={() => setStep(s.n)}>
                  Edit
                </Button>
              </div>
              <DescriptionList layout="inline" aria-label={s.title}>
                {s.items.map(([label, value]) => (
                  <DescriptionItem key={label} label={label}>
                    {value}
                  </DescriptionItem>
                ))}
              </DescriptionList>
            </Card>
          ))}
        </div>
      )}
    </FormWizard>
  );
}
