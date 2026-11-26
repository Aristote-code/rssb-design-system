import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

export function YourEmployer() {
  return (
    <Fieldset legend={<h2 className="inline text-heading-4 text-primary">Who is your employer?</h2>} hint="As written on your payslip or contract" required>
      <div className="grid gap-24 sm:grid-cols-2">
        <Input label="Employer name" name="employerName" autoComplete="organization" />
        <Input label="Employer TIN" name="employerTin" inputMode="numeric" spellCheck={false} />
      </div>
    </Fieldset>
  );
}
