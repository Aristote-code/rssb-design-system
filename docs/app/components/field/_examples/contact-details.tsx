import { Input } from "@/registry/ui/input";

export function ContactDetails() {
  return (
    <div className="grid gap-24">
      <Input label="Member ID" hint="Contact RSSB if your member ID is wrong" readOnly name="memberId" defaultValue="40021734" />
      <Input
        label="Phone number"
        hint="For a number outside Rwanda, start with + and the country code"
        required
        type="tel"
        name="phone"
        autoComplete="tel"
        defaultValue="0788 123 456"
      />
      <Input label="Email address" type="email" name="email" autoComplete="email" />
    </div>
  );
}
