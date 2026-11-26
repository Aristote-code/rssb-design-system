import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

export function OtherSchemes() {
  return (
    <CheckboxGroup legend="Do you belong to any other health scheme?" hint="Select all that apply" name="otherSchemes" required>
      <Checkbox value="mutuelle" label="Community-based health insurance (Mutuelle de santé)" />
      <Checkbox value="mmi" label="Military Medical Insurance" />
      <Checkbox value="private" label="A private insurer" />
      <Checkbox value="none" label="No, none of these" exclusive />
    </CheckboxGroup>
  );
}
