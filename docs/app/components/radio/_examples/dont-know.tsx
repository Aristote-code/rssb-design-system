import { Radio, RadioGroup } from "@/registry/ui/radio";

export function EmployerRegistered() {
  return (
    <RadioGroup legend="Has your employer registered you with RSSB?" hint="Your payslip shows an RSSB deduction if they have" name="employerRegistered" required>
      <Radio value="yes" label="Yes" />
      <Radio value="no" label="No" />
      <Radio value="unknown" label="I do not know" description="We will check with your employer" />
    </RadioGroup>
  );
}
