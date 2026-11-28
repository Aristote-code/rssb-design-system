import { CardSelectable } from "@/registry/ui/card";
import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

/* Checkbox cards with a figure each: the employer chooses the schemes to declare for a new employee. */
export function SchemesDeclared() {
  return (
    <CheckboxGroup legend="Which schemes does this employee join?" hint="Select all that apply" name="schemes" required>
      <CardSelectable price="6% of gross salary">
        <Checkbox value="pension" label="Pension" description="3% from the employee and 3% from you" />
      </CardSelectable>
      <CardSelectable price="2% of gross salary">
        <Checkbox value="occupational" label="Occupational hazards" description="Paid by you alone" />
      </CardSelectable>
      <CardSelectable price="0.6% of gross salary">
        <Checkbox value="maternity" label="Maternity leave" description="0.3% from the employee and 0.3% from you" />
      </CardSelectable>
      <CardSelectable price="15% of basic salary">
        <Checkbox value="medical" label="Medical scheme" description="7.5% from the employee and 7.5% from you" />
      </CardSelectable>
    </CheckboxGroup>
  );
}
