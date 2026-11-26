import { Radio, RadioGroup } from "@/registry/ui/radio";

export function ClaimFor() {
  return (
    <RadioGroup legend="Who is this claim for?" name="claimFor" required>
      <Radio value="me" label="Me" />
      <Radio value="dependant" label="One of my dependants" />
    </RadioGroup>
  );
}
