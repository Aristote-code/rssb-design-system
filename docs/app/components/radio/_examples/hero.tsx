import { Radio, RadioGroup } from "@/registry/ui/radio";

export function PensionPayment() {
  return (
    <RadioGroup legend="How do you want to receive your pension?" hint="You can change this later in your profile" name="pensionPayment" required>
      <Radio value="bank" label="Bank account" />
      <Radio value="mtn" label="MTN Mobile Money" />
      <Radio value="airtel" label="Airtel Money" />
    </RadioGroup>
  );
}
