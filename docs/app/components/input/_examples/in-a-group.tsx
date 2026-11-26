import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

/* One question, three inputs: the hint sits under the legend, the error on the Fieldset under the
   inputs. Only the year is wrong, so the day and month set invalid to false. */
export function DateOfBirth() {
  return (
    <Fieldset legend="Date of birth" hint="For example, 27 3 1985" required error="Date of birth must include a year">
      <div className="grid grid-cols-3 gap-16">
        <Input label="Day" name="dobDay" inputMode="numeric" autoComplete="bday-day" defaultValue="27" invalid={false} />
        <Input label="Month" name="dobMonth" inputMode="numeric" autoComplete="bday-month" defaultValue="3" invalid={false} />
        <Input label="Year" name="dobYear" inputMode="numeric" autoComplete="bday-year" />
      </div>
    </Fieldset>
  );
}
