import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

export function DependantsCovered() {
  return (
    <CheckboxGroup
      legend="Who should your medical cover include?"
      hint="Select all that apply"
      name="covered"
      required
      error="Select at least one person to cover"
    >
      <Checkbox value="me" label="Me" />
      <Checkbox value="spouse" label="My spouse" />
      <Checkbox value="children" label="My children under 18" />
    </CheckboxGroup>
  );
}
