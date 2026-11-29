"use client";

import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { FormSection } from "@/registry/ui/form-section";
import { FormWizard } from "@/registry/ui/form-wizard";
import { Input } from "@/registry/ui/input";
import { LayoutShell } from "./shell";

/* L5 Form or wizard: the FormWizard (Save and exit in its header, the Stepper rail, the step) with a
   sticky ActionFooter of Back and Continue only. A short form is a PageHeader, FormSections and the
   same footer. */
export function FormLayout() {
  return (
    <LayoutShell id="l5" variant="employer" current="employees">
      <FormWizard
        title="Register an employee"
        steps={[{ label: "Personal details" }, { label: "Job and salary" }, { label: "Review and submit" }]}
        current={2}
        stepTitle="Job and salary"
        stepperText={{ label: "Register an employee steps" }}
        saveExit={<Button variant="tertiary" leadingIcon="save-2">Save and exit</Button>}
        footer={
          <ActionFooter position="sticky" align="between">
            <Button variant="outline" leadingIcon="arrow-left">Back</Button>
            <Button trailingIcon="arrow-right">Continue</Button>
          </ActionFooter>
        }
      >
        <FormSection title="Job" layout="stacked">
          <Input required label="Job title" defaultValue="Site engineer" />
          <Input required label="Gross monthly salary (RWF)" inputMode="numeric" defaultValue="850,000" />
        </FormSection>
      </FormWizard>
    </LayoutShell>
  );
}
