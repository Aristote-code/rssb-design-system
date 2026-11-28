import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { FormWizard } from "@/registry/ui/form-wizard";
import { Input } from "@/registry/ui/input";

const steps = [{ label: "Employer details" }, { label: "Contact person" }, { label: "Bank account" }, { label: "Review and submit" }];

/* The first step: no Back, only Continue at the end. */
export function FirstStep() {
  return (
    <FormWizard
      title="Register an employer"
      steps={steps}
      current={1}
      stepTitle="Employer details"
      stepDescription="As they appear on the RDB certificate."
      saveExit={<Button variant="tertiary" leadingIcon="save-2">Save and exit</Button>}
      footer={
        <ActionFooter position="sticky">
          <Button trailingIcon="arrow-right">Continue</Button>
        </ActionFooter>
      }
    >
      <Input required label="Company name" defaultValue="Umucyo Builders Ltd" />
      <Input required label="TIN" defaultValue="102345678" inputMode="numeric" />
    </FormWizard>
  );
}
