import { ErrorSummary } from "@/registry/ui/error-summary";
import { Input } from "@/registry/ui/input";

/* Six errors, in the order of the fields on the page. Each link scrolls to its field's label. */
const ERRORS = [
  { target: "many-first-name", message: "Enter your first name" },
  { target: "many-last-name", message: "Enter your last name" },
  { target: "many-national-id", message: "Enter all 16 digits of your national ID" },
  { target: "many-phone", message: "Enter a phone number, like 0788 123 456 or +250 788 123 456" },
  { target: "many-district", message: "Enter your district" },
  { target: "many-employer-tin", message: "Enter your employer's TIN: 9 digits, on your payslip" },
];
const errorOf = (target: string) => ERRORS.find((e) => e.target === target)?.message;

export function ManyErrors() {
  return (
    <div className="grid gap-24">
      <ErrorSummary errors={ERRORS} />
      <div className="grid gap-24 sm:grid-cols-2">
        <Input id="many-first-name" label="First name" error={errorOf("many-first-name")} required name="firstName" autoComplete="given-name" />
        <Input id="many-last-name" label="Last name" error={errorOf("many-last-name")} required name="lastName" autoComplete="family-name" />
      </div>
      <Input id="many-national-id" label="National ID number" hint="The 16 digits on your national ID" error={errorOf("many-national-id")} required name="nationalId" inputMode="numeric" spellCheck={false} defaultValue="1198580123456" />
      <Input id="many-phone" label="Phone number" hint="For a number outside Rwanda, start with + and the country code" error={errorOf("many-phone")} required type="tel" name="phone" autoComplete="tel" defaultValue="788" />
      <Input id="many-district" label="District" error={errorOf("many-district")} required name="district" autoComplete="address-level2" />
      <Input id="many-employer-tin" label="Employer TIN" hint="9 digits, on your payslip" error={errorOf("many-employer-tin")} required name="employerTin" inputMode="numeric" spellCheck={false} defaultValue="10235" />
    </div>
  );
}
