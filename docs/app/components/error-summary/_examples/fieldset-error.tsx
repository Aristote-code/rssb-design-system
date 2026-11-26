import { Fieldset } from "@/registry/ui/field";
import { ErrorSummary } from "@/registry/ui/error-summary";
import { Input } from "@/registry/ui/input";

/* The Fieldset's one error links to its first control in error: the year. */
export function DateOfBirthInSummary() {
  return (
    <div className="grid gap-24">
      <ErrorSummary
        errors={[
          { target: "fs-dob-year", message: "Date of birth must include a year" },
          { target: "fs-national-id", message: "Enter your national ID number" },
        ]}
      />
      <Fieldset legend="Date of birth" hint="For example, 27 3 1985" required error="Date of birth must include a year">
        <div className="grid grid-cols-3 gap-16">
          <Input id="fs-dob-day" label="Day" name="dobDay" inputMode="numeric" autoComplete="bday-day" defaultValue="27" invalid={false} />
          <Input id="fs-dob-month" label="Month" name="dobMonth" inputMode="numeric" autoComplete="bday-month" defaultValue="3" invalid={false} />
          <Input id="fs-dob-year" label="Year" name="dobYear" inputMode="numeric" autoComplete="bday-year" />
        </div>
      </Fieldset>
      <Input id="fs-national-id" label="National ID number" hint="The 16 digits on your national ID" error="Enter your national ID number" required name="nationalId" inputMode="numeric" spellCheck={false} />
    </div>
  );
}
