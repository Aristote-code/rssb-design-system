import { Textarea } from "@/registry/ui/textarea";

export function OtherReason() {
  return (
    <Textarea
      label="Other reason for leaving"
      hint="Choose Other as the reason for leaving to write one"
      required
      disabled
      rows={3}
      name="otherReason"
    />
  );
}
