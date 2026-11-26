import { Radio, RadioGroup } from "@/registry/ui/radio";

export function WhoIsFillingIn() {
  return (
    <RadioGroup legend="Who is filling in this form?" hint="If you are helping someone, answer every question about them, not about you" name="filledInBy" required>
      <Radio value="member" label="The member" />
      <Radio value="helper" label="Someone helping the member" />
    </RadioGroup>
  );
}
