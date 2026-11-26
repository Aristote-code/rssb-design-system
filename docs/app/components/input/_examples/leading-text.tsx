import { Input } from "@/registry/ui/input";

export function GrossSalary() {
  return (
    <Input
      label="Gross monthly salary in RWF"
      hint="Before tax and other deductions"
      required
      name="grossSalary"
      inputMode="numeric"
      leadingText="RWF"
      defaultValue="350,000"
    />
  );
}
