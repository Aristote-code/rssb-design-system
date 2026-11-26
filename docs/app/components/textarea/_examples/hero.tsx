import { Textarea } from "@/registry/ui/textarea";

export function AppealReason() {
  return (
    <Textarea
      label="Reason for your appeal"
      hint="Say why you think the decision is wrong"
      required
      characterLimit={1000}
      name="appealReason"
    />
  );
}
