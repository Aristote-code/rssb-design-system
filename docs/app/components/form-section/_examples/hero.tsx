import { FormSection } from "@/registry/ui/form-section";
import { Input } from "@/registry/ui/input";
import { Select, SelectItem } from "@/registry/ui/select";

export function PersonalDetails() {
  return (
    <FormSection title="Personal details" description="As they appear on your national ID" columns={2}>
      <Input label="First name" name="firstName" autoComplete="given-name" defaultValue="Aline" required />
      <Input label="Last name" name="lastName" autoComplete="family-name" defaultValue="Uwase" required />
      <Input label="National ID number" name="nationalId" inputMode="numeric" spellCheck={false} defaultValue="1 1995 8 0023450 0 22" required className="sm:col-span-2" />
      <Select label="Sex" name="sex" autoComplete="sex" placeholder="Select an option" required>
        <SelectItem value="female">Female</SelectItem>
        <SelectItem value="male">Male</SelectItem>
      </Select>
      <Input label="Date of birth" hint="For example, 27 3 1995" name="dob" autoComplete="bday" required />
    </FormSection>
  );
}
