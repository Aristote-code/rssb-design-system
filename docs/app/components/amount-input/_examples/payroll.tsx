"use client";

import * as React from "react";
import { AmountInput, formatAmount } from "@/registry/ui/amount-input";

export function PayrollContribution() {
  const [salary, setSalary] = React.useState<number | null>(320000);
  const pension = salary ? Math.round(salary * 0.06) : 0;
  const maternity = salary ? Math.round(salary * 0.003) : 0;
  return (
    <div className="flex flex-col gap-16">
      <AmountInput label="Gross salary in RWF" hint="For November 2026" value={salary} onValueChange={setSalary} required name="gross" />
      <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-16 gap-y-8 text-caption-regular">
        <dt className="text-secondary">Pension, 6%</dt>
        <dd className="m-0 text-end tabular-nums text-primary">RWF {formatAmount(pension)}</dd>
        <dt className="text-secondary">Maternity leave, 0.3%</dt>
        <dd className="m-0 text-end tabular-nums text-primary">RWF {formatAmount(maternity)}</dd>
      </dl>
    </div>
  );
}
