import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

export function PaymentMethods() {
  return (
    <CheckboxGroup legend="How can we pay you?" hint="Select all that apply. We use the first one that works." name="payTo" required>
      <Checkbox value="bank" label="Bank account" description="Bank of Kigali, ending 4471" />
      <Checkbox value="momo" label="MTN Mobile Money" description="0788 123 456" />
      <Checkbox value="airtel" label="Airtel Money" description="Add an Airtel number to your profile to use it" disabled />
    </CheckboxGroup>
  );
}
