import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";

/* A form on a phone: every control lg (48), the Button the same size and as wide as the fields. */
export function RegisterOnAPhone() {
  return (
    <form noValidate className="grid gap-24">
      <Input
        size="lg"
        label="National ID number"
        hint="The 16 digits on your national ID"
        required
        name="nationalId"
        inputMode="numeric"
        spellCheck={false}
      />
      <Input
        size="lg"
        label="Phone number"
        hint="For a number outside Rwanda, start with + and the country code"
        required
        type="tel"
        name="phone"
        autoComplete="tel"
      />
      <Input size="lg" label="Email address" type="email" name="email" autoComplete="email" />
      <Button size="lg" type="submit" className="w-full">
        Continue
      </Button>
    </form>
  );
}
