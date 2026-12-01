import { Input } from "@/registry/ui/input";

export function HealthFacility() {
  return <Input label="Health facility" hint="The hospital or health centre that treated you" required name="facility" trailingIcon="hospital" />;
}
