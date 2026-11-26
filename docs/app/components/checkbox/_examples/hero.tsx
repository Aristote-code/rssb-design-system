import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

export function BenefitsQuestion() {
  return (
    <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" name="benefits" required>
      <Checkbox value="pension" label="Old-age pension" description="Paid each month from the age of 60" />
      <Checkbox value="maternity" label="Maternity leave benefit" />
      <Checkbox value="medical" label="Medical scheme refund" />
      <Checkbox value="none" label="None of these" exclusive />
    </CheckboxGroup>
  );
}
