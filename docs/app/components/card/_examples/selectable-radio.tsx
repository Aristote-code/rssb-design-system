import { CardSelectable } from "@/registry/ui/card";
import { Radio, RadioGroup } from "@/registry/ui/radio";

export function ContributionFrequency() {
  return (
    <RadioGroup legend="How often do you want to pay into Ejo Heza?" name="ejoHezaFrequency" required>
      <CardSelectable>
        <Radio value="monthly" label="Every month" description="The same amount on the same day each month" />
      </CardSelectable>
      <CardSelectable>
        <Radio value="quarterly" label="Every 3 months" description="Four payments a year, in March, June, September and December" />
      </CardSelectable>
      <CardSelectable>
        <Radio value="any" label="When I can" description="Pay any amount, at any time" />
      </CardSelectable>
    </RadioGroup>
  );
}
