import { Input } from "@/registry/ui/input";

export function PhoneNumber() {
  return (
    <Input
      label="Phone number"
      required
      type="tel"
      name="phone"
      autoComplete="tel"
      defaultValue="0788 12"
      error="Enter a phone number, like 0788 123 456 or +250 788 123 456"
    />
  );
}
