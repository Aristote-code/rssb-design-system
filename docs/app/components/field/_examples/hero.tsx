import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

export function DateOfBirth() {
  return (
    <Fieldset legend="Date of birth" hint="For example, 27 3 1985" required>
      <div className="grid grid-cols-3 gap-16">
        <Input label="Day" name="dobDay" inputMode="numeric" autoComplete="bday-day" />
        <Input label="Month" name="dobMonth" inputMode="numeric" autoComplete="bday-month" />
        <Input label="Year" name="dobYear" inputMode="numeric" autoComplete="bday-year" />
      </div>
    </Fieldset>
  );
}
