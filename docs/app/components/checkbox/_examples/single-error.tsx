import { Checkbox } from "@/registry/ui/checkbox";

export function Declaration() {
  return (
    <Checkbox
      name="declaration"
      label="I confirm that the information I have given is correct"
      description="Giving false information can stop your benefit"
      required
      error="Confirm that the information is correct to continue"
    />
  );
}
