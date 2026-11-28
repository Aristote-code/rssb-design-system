import { CardSelectable } from "@/registry/ui/card";
import { Radio, RadioGroup } from "@/registry/ui/radio";

/* price: inline after the label, one step lighter, and part of the option's name. */
export function EjoHezaPlan() {
  return (
    <RadioGroup legend="Which Ejo Heza plan do you want?" hint="You can change your plan once a year" name="ejoHezaPlan" required>
      <CardSelectable icon="wallet" price="RWF 1,000 a month">
        <Radio value="starter" label="Starter" description="Long-term savings, paid out from the age of 55" />
      </CardSelectable>
      <CardSelectable icon="wallet-add" price="RWF 5,000 a month">
        <Radio value="standard" label="Standard" description="Savings and life cover for your family" />
      </CardSelectable>
      <CardSelectable icon="security-safe" price="RWF 15,000 a month">
        <Radio value="plus" label="Plus" description="Savings, life cover and a funeral benefit" />
      </CardSelectable>
    </RadioGroup>
  );
}
