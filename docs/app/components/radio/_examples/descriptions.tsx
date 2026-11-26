import { Radio, RadioGroup } from "@/registry/ui/radio";

export function StatementDelivery() {
  return (
    <RadioGroup legend="How do you want to get your statement?" name="statementDelivery" required>
      <Radio value="email" label="By email" description="A PDF sent to the email address in your profile" />
      <Radio value="sms" label="By SMS" description="A link to download it, which works for 7 days" />
      <Radio value="branch" label="Collect it at an RSSB branch" description="Bring your national ID. It is ready 2 working days after you ask" />
    </RadioGroup>
  );
}
