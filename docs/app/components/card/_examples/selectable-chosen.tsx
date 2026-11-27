import { CardSelectable } from "@/registry/ui/card";
import { Radio, RadioGroup } from "@/registry/ui/radio";

/* A setting with a safe default, so one card starts chosen. A question starts with nothing chosen. */
export function StatementDelivery() {
  return (
    <RadioGroup legend="How should we send your yearly statement?" name="statementDelivery" defaultValue="sms" required>
      <CardSelectable>
        <Radio value="sms" label="Text message with a link" description="To 078 812 3456" />
      </CardSelectable>
      <CardSelectable>
        <Radio value="email" label="Email" description="To uwase.aline@example.rw" />
      </CardSelectable>
      <CardSelectable>
        <Radio value="post" label="Letter" description="To your address in Gasabo" />
      </CardSelectable>
    </RadioGroup>
  );
}
