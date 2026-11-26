import { Textarea } from "@/registry/ui/textarea";

const pasted =
  "My employer, Kigali Builders Ltd, stopped paying my contributions in March 2026 although the money was taken from my salary every month. " +
  "I have payslips for March to September that show the deduction. The statement I received from RSSB shows no contribution for those months.";

export function ContributionQuery() {
  return (
    <Textarea
      label="What is wrong with your statement"
      hint="Say which months are wrong and what you expected to see"
      required
      characterLimit={200}
      name="statementQuery"
      defaultValue={pasted}
    />
  );
}
