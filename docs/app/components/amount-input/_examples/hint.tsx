"use client";

import { AmountInput } from "@/registry/ui/amount-input";

export function AmountWithHint() {
  return <AmountInput label="Gross salary in RWF" hint="Before tax, as on the payslip" required name="grossSalary" />;
}
