import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

export function NextOfKin() {
  return (
    <Fieldset
      legend="Next of kin"
      hint="The person we contact if we cannot reach you"
      error="Enter a phone number for your next of kin, like 0788 123 456"
      required
    >
      <div className="grid gap-24 sm:grid-cols-2">
        {/* The name is fine: invalid={false} keeps its edge neutral. */}
        <Input label="Full name" name="kinName" defaultValue="Uwase Aline" invalid={false} />
        <Input label="Phone number" type="tel" name="kinPhone" />
      </div>
    </Fieldset>
  );
}
