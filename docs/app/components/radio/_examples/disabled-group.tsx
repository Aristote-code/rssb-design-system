import { Radio, RadioGroup } from "@/registry/ui/radio";

export function ContributionSchedule() {
  return (
    <RadioGroup legend="How often your contributions are paid" hint="Your employer sets this. Ask them to change it" name="contributionSchedule" defaultValue="monthly" required disabled>
      <Radio value="monthly" label="Every month" />
      <Radio value="quarterly" label="Every 3 months" />
    </RadioGroup>
  );
}
