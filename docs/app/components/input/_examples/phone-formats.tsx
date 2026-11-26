import { Input } from "@/registry/ui/input";

/* Any format people know: a local number with spaces, or a number abroad with its country code.
   No fixed +250, no mask; the service normalises the number. */
export function PhoneNumbers() {
  return (
    <div className="grid gap-24">
      <Input
        label="Your phone number"
        hint="For a number outside Rwanda, start with + and the country code"
        required
        type="tel"
        name="phone"
        autoComplete="tel"
        defaultValue="0788 123 456"
      />
      <Input
        label="Next of kin's phone number"
        hint="For a number outside Rwanda, start with + and the country code"
        required
        type="tel"
        name="nextOfKinPhone"
        defaultValue="+254 712 345 678"
      />
    </div>
  );
}
