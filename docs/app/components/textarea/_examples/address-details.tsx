import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";
import { Textarea } from "@/registry/ui/textarea";

/* Many members have no street address: the administrative units say the area, and directions in
   their own words say how to find the house. */
export function HomeAddress() {
  return (
    <Fieldset legend="Where you live" hint="We use this to send letters about your pension" required>
      <div className="grid gap-24 sm:grid-cols-2">
        <Input label="District" name="district" autoComplete="address-level2" />
        <Input label="Sector" name="sector" autoComplete="address-level3" />
        <Input label="Cell" name="cell" />
        <Input label="Village" name="village" />
        <Textarea
          label="How to find your home"
          hint="For example, the house with the green gate behind the primary school"
          rows={3}
          name="directions"
          autoComplete="off"
          className="sm:col-span-2"
        />
      </div>
    </Fieldset>
  );
}
