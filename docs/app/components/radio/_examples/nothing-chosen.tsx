import { Radio, RadioGroup } from "@/registry/ui/radio";

export function PaymentFrequency() {
  return (
    <RadioGroup legend="How often do you want to pay into Ejo Heza?" name="paymentFrequency" required>
      <Radio value="monthly" label="Every month" />
      <Radio value="quarterly" label="Every 3 months" />
      <Radio value="yearly" label="Once a year" />
    </RadioGroup>
  );
}
