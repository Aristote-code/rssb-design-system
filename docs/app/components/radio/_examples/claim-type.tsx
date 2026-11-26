import { Radio, RadioGroup } from "@/registry/ui/radio";

export function ClaimType() {
  return (
    <RadioGroup legend="What do you want to claim?" name="claimType" required>
      <Radio value="maternity" label="Maternity leave benefit" description="Paid while you are on maternity leave from work" />
      <Radio value="occupational-hazard" label="Work injury or illness" description="For an accident at work, on the way to work, or an illness caused by your job" />
      <Radio value="old-age" label="Old-age pension" description="From age 60, after at least 15 years of contributions" />
      <Radio value="survivor" label="Survivor's benefit" description="For the family of a member who has died" />
      <Radio value="refund" label="Refund of contributions" description="If you reach 60 with less than 15 years of contributions" />
    </RadioGroup>
  );
}
