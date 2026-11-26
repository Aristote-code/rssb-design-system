import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

export function HomeAddress() {
  return (
    <Fieldset legend="Home address" hint="Where you live now, not where you were born" required>
      <div className="grid gap-24 sm:grid-cols-3">
        <Input label="Province" name="province" autoComplete="address-level1" defaultValue="City of Kigali" />
        <Input label="District" name="district" autoComplete="address-level2" defaultValue="Gasabo" />
        <Input label="Sector" name="sector" autoComplete="address-level3" defaultValue="Kimironko" />
      </div>
    </Fieldset>
  );
}
