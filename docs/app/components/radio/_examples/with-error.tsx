import { Radio, RadioGroup } from "@/registry/ui/radio";

/* The group as it looks after Continue was pressed with nothing chosen. */
export function WhoIsPaying() {
  return (
    <RadioGroup
      legend="Who is paying this contribution?"
      hint="Your employer pays it while you are on their payroll"
      name="payer"
      required
      error="Select who is paying this contribution"
    >
      <Radio value="me" label="Me (self-employed)" />
      <Radio value="employer" label="My employer" />
    </RadioGroup>
  );
}
