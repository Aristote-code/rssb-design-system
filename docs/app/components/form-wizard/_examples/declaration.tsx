import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { FormSection } from "@/registry/ui/form-section";
import { FormWizard } from "@/registry/ui/form-wizard";
import { Input } from "@/registry/ui/input";

const steps = [
  { label: "Employees", description: "Who worked in November" },
  { label: "Salaries", description: "Gross pay per employee" },
  { label: "Payment", description: "How you pay" },
  { label: "Review and submit" },
];

/* Employer: a monthly declaration at step 2, its Save and exit kept for a long payroll. */
export function MonthlyDeclaration() {
  return (
    <FormWizard
      title="November 2026 declaration"
      description="Umucyo Builders Ltd, due by 15 December"
      steps={steps}
      current={2}
      stepTitle="Salaries"
      stepDescription="Enter the gross salary for each employee. Contributions are worked out for you."
      saveExit={<Button variant="tertiary" leadingIcon="save-2">Save and exit</Button>}
      footer={
        <ActionFooter position="sticky" align="between">
          <Button variant="outline" leadingIcon="arrow-left">Back</Button>
          <Button trailingIcon="arrow-right">Continue</Button>
        </ActionFooter>
      }
    >
      <FormSection title="Employees" layout="stacked" columns={2}>
        <Input required label="Mukamana Alice, salary in RWF" defaultValue="450,000" trailingText="RWF" inputMode="numeric" />
        <Input required label="Nkurunziza Eric, salary in RWF" defaultValue="380,000" trailingText="RWF" inputMode="numeric" />
        <Input required label="Uwimana Grace, salary in RWF" defaultValue="520,000" trailingText="RWF" inputMode="numeric" />
        <Input required label="Habimana Jean, salary in RWF" defaultValue="300,000" trailingText="RWF" inputMode="numeric" />
      </FormSection>
    </FormWizard>
  );
}
