import { Radio, RadioGroup } from "@/registry/ui/radio";

export function RefundMethod() {
  return (
    <RadioGroup legend="How do you want to receive your refund?" name="refundMethod" required>
      <Radio value="bank" label="Bank account" description="Bank of Kigali, account ending 4821" />
      <Radio value="momo" label="Mobile money" description="Add a phone number to your profile to use mobile money" disabled />
    </RadioGroup>
  );
}
