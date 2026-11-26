import { Input } from "@/registry/ui/input";

export function MemberRegistration() {
  return (
    <div className="grid gap-24">
      <Input
        label="National ID number"
        hint="The 16 digits on your national ID"
        required
        name="nationalId"
        inputMode="numeric"
        spellCheck={false}
      />
      <Input
        label="Phone number"
        hint="For a number outside Rwanda, start with + and the country code"
        required
        type="tel"
        name="phone"
        autoComplete="tel"
      />
      <Input label="Email address" hint="We send your statements here" type="email" name="email" autoComplete="email" />
    </div>
  );
}
