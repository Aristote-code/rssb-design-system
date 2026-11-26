import { Input } from "@/registry/ui/input";

export function EmployerTin() {
  return (
    <Input
      label="Employer TIN"
      hint="9 digits, on the employer's RDB registration certificate"
      error="Enter the employer's TIN as it appears on the certificate: 9 digits"
      required
      name="employerTin"
      inputMode="numeric"
      autoComplete="off"
      spellCheck={false}
      defaultValue="10234567"
    />
  );
}
