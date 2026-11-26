import { Input } from "@/registry/ui/input";

export function MobileMoneyNumber() {
  return (
    <Input
      label="Mobile money number"
      hint="Choose Mobile money as the payment method to enter a number"
      required
      disabled
      type="tel"
      name="momoNumber"
    />
  );
}
