import { Textarea } from "@/registry/ui/textarea";

export function DependantDetails() {
  return (
    <Textarea
      label="Why your dependant cannot work"
      hint="Up to 300 characters"
      required
      characterLimit={300}
      countThreshold={0.75}
      name="dependantReason"
    />
  );
}
