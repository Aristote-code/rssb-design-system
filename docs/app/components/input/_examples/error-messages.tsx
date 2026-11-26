import { Input } from "@/registry/ui/input";

/* One message per mistake: what went wrong and how to fix it, in the words of the label. What the
   person typed stays in the box. */
export function ErrorMessages() {
  return (
    <div className="grid gap-24 sm:grid-cols-2">
      <Input label="Member ID" hint="8 digits, on your RSSB membership card" required name="memberId" inputMode="numeric" error="Enter your member ID" />
      <Input
        label="Member ID"
        hint="8 digits, on your RSSB membership card"
        required
        name="memberId"
        inputMode="numeric"
        defaultValue="4002173"
        error="Enter your member ID as it appears on your card: 8 digits"
      />
      <Input
        label="National ID number"
        hint="The 16 digits on your national ID"
        required
        name="nationalId"
        inputMode="numeric"
        defaultValue="119858012345"
        error="Enter all 16 digits of your national ID"
      />
      <Input
        label="Phone number"
        hint="For a number outside Rwanda, start with + and the country code"
        required
        type="tel"
        name="phone"
        defaultValue="0788 12x 456"
        error="Enter a phone number, like 0788 123 456 or +250 788 123 456"
      />
      <Input
        label="Contribution amount in RWF"
        hint="At least 1,000 RWF"
        required
        name="amount"
        inputMode="numeric"
        trailingText="RWF"
        defaultValue="500"
        error="Enter an amount of at least 1,000 RWF"
      />
      <Input
        label="Email address"
        type="email"
        name="email"
        defaultValue="marie.uwase.example.com"
        error="Enter an email address with an @, like name@example.com"
      />
    </div>
  );
}
