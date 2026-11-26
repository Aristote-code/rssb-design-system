import { Input } from "@/registry/ui/input";

export function PhoneNumber() {
  return (
    <Input
      label="Phone number"
      hint="For a number outside Rwanda, start with + and the country code"
      required
      type="tel"
      name="phone"
      autoComplete="tel"
    />
  );
}
