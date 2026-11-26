import { Checkbox } from "@/registry/ui/checkbox";

export function EmployerManaged() {
  return (
    <Checkbox
      name="payslipCopy"
      label="Send a copy of each contribution receipt to my employer"
      description="Your employer has made this a rule for all its staff"
      defaultChecked
      disabled
    />
  );
}
