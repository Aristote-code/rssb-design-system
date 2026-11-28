import { FormSection } from "@/registry/ui/form-section";
import { Input } from "@/registry/ui/input";
import { Select, SelectItem } from "@/registry/ui/select";

/* Health facility profile: two sections, the second with a field that takes the whole row. */
export function FacilityProfile() {
  return (
    <div>
      <FormSection title="Facility" description="Shown to members when they choose where to be treated" columns={2}>
        <Input label="Facility name" name="facilityName" defaultValue="Kibagabaga District Hospital" required className="sm:col-span-2" />
        <Select label="Type" name="facilityType" defaultValue="district" required>
          <SelectItem value="health-centre">Health centre</SelectItem>
          <SelectItem value="district">District hospital</SelectItem>
          <SelectItem value="referral">Referral hospital</SelectItem>
          <SelectItem value="pharmacy">Pharmacy</SelectItem>
        </Select>
        <Input label="Licence number" name="licence" defaultValue="MOH-HF-2019-0417" spellCheck={false} required />
      </FormSection>
      <FormSection title="Location" columns={2}>
        <Select label="District" name="district" autoComplete="address-level2" defaultValue="gasabo" required>
          <SelectItem value="gasabo">Gasabo</SelectItem>
          <SelectItem value="kicukiro">Kicukiro</SelectItem>
          <SelectItem value="nyarugenge">Nyarugenge</SelectItem>
        </Select>
        <Input label="Sector" name="sector" defaultValue="Kimironko" required />
        <Input label="Street address" name="street" autoComplete="street-address" defaultValue="KG 19 Ave" className="sm:col-span-2" />
      </FormSection>
    </div>
  );
}
