import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

export function EmployerContact() {
  return (
    <Fieldset legend="Employer contact" hint="Your employer keeps these details up to date" disabled>
      <div className="grid gap-24 sm:grid-cols-2">
        <Input label="Employer name" name="employer" defaultValue="Bank of Kigali" />
        <Input label="Employer phone number" type="tel" name="employerPhone" defaultValue="0788 123 456" />
      </div>
    </Fieldset>
  );
}
