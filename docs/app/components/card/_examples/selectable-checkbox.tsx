import { CardSelectable } from "@/registry/ui/card";
import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

export function BenefitsApplied() {
  return (
    <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" name="benefits" required>
      <CardSelectable>
        <Checkbox value="pension" label="Old-age pension" description="Paid each month from the age of 60" />
      </CardSelectable>
      <CardSelectable>
        <Checkbox value="survivor" label="Survivor's pension" description="For the family of a member who has died" />
      </CardSelectable>
      <CardSelectable>
        <Checkbox value="injury" label="Occupational injury benefit" description="After an accident or illness caused by your work" />
      </CardSelectable>
    </CheckboxGroup>
  );
}
