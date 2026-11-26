import { Radio, RadioGroup } from "@/registry/ui/radio";

export function FirstClaim() {
  return (
    <RadioGroup legend="Is this your first claim?" name="firstClaim" orientation="horizontal" required>
      <Radio value="yes" label="Yes" />
      <Radio value="no" label="No" />
    </RadioGroup>
  );
}
