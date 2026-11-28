import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { ErrorSummary } from "@/registry/ui/error-summary";
import { FormWizard } from "@/registry/ui/form-wizard";
import { Input } from "@/registry/ui/input";

const steps = [{ label: "Personal details" }, { label: "Employment history" }, { label: "Payment account" }, { label: "Review and submit" }];

/* Continue found errors: an ErrorSummary at the top of the step; the step does not change. */
export function WithErrors() {
  return (
    <FormWizard
      title="Survivor pension application"
      steps={steps}
      current={2}
      stepTitle="Employment history"
      footer={
        <ActionFooter position="sticky" align="between">
          <Button variant="outline" leadingIcon="arrow-left">Back</Button>
          <Button trailingIcon="arrow-right">Continue</Button>
        </ActionFooter>
      }
    >
      <ErrorSummary errors={[{ target: "employer", message: "Enter your last employer's name" }, { target: "left", message: "Enter the date you left as day, month and year" }]} />
      <Input required id="employer" label="Employer name" error="Enter your last employer's name" />
      <Input required id="left" label="Date you left" hint="For example, 31 10 2026" error="Enter the date you left as day, month and year" defaultValue="October" />
    </FormWizard>
  );
}
