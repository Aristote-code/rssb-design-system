import { CardSelectable } from "@/registry/ui/card";
import { Radio, RadioGroup } from "@/registry/ui/radio";

export function PensionStart() {
  return (
    <RadioGroup legend="When do you want your pension to start?" name="pensionStart" required>
      <CardSelectable>
        <Radio value="60" label="At 60" description="Your full pension, from 4 March 2031" />
      </CardSelectable>
      <CardSelectable>
        <Radio value="55" label="Early, at 55" description="Open from 15 years of contributions; you have 12" disabled />
      </CardSelectable>
    </RadioGroup>
  );
}
