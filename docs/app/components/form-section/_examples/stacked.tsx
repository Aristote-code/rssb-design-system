import { FormSection } from "@/registry/ui/form-section";
import { Input } from "@/registry/ui/input";

/* stacked: the title and description above the fields, for a narrow column, a card or a dialog. */
export function NextOfKin() {
  return (
    <FormSection layout="stacked" title="Next of kin" description="The person we contact if we cannot reach you">
      <Input label="Full name" name="kinName" autoComplete="off" required />
      <Input label="Relationship" hint="For example, spouse, parent or child" name="kinRelationship" required />
      <Input label="Phone number" type="tel" name="kinPhone" autoComplete="off" required />
    </FormSection>
  );
}
