import { CardSelectable } from "@/registry/ui/card";
import { Radio, RadioGroup } from "@/registry/ui/radio";

/* Side by side: your own grid inside the group, with its own gap. Below the sm breakpoint the cards stack. */
export function SavingsPlan() {
  return (
    <RadioGroup legend="Choose a savings plan" name="savingsPlan" required>
      <div className="grid gap-12 sm:grid-cols-2">
        <CardSelectable>
          <Radio value="2000" label="RWF 2,000 a month" description="About RWF 1.1 million after 30 years" />
        </CardSelectable>
        <CardSelectable>
          <Radio value="5000" label="RWF 5,000 a month" description="About RWF 2.8 million after 30 years" />
        </CardSelectable>
      </div>
    </RadioGroup>
  );
}
