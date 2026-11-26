import { Textarea } from "@/registry/ui/textarea";

export function AppealReasonMissing() {
  return <Textarea label="Reason for your appeal" required name="appealReason" error="Enter the reason for your appeal" />;
}
