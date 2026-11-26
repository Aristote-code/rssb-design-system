import { Textarea } from "@/registry/ui/textarea";

export function SubmittedReason() {
  return (
    <Textarea
      label="Reason you gave"
      hint="You sent this on 12 November 2026. Contact RSSB to add to it."
      readOnly
      rows={3}
      name="submittedReason"
      defaultValue="The pension started from the wrong date. I retired on 1 July 2026, not 1 September 2026, and I have my last payslip from June."
    />
  );
}
