import { Input } from "@/registry/ui/input";

export function EmployerDetails() {
  return (
    <div className="grid gap-24">
      <Input
        label="Tax identification number (TIN)"
        hint="9 digits, on your RDB registration certificate"
        error="Enter your TIN as it appears on your certificate: 9 digits"
        required
        name="tin"
        inputMode="numeric"
        spellCheck={false}
        defaultValue="10234567"
      />
      <Input label="Company name" hint="As registered with RDB" required name="companyName" autoComplete="organization" defaultValue="Inyange Industries Ltd" />
      <Input label="Business sector" hint="The main work of the company, for example Construction or Retail" required name="sector" defaultValue="Food processing" />
    </div>
  );
}
