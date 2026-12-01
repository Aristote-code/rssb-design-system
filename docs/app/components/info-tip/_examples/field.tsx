"use client";

import { InfoTip } from "@/registry/ui/info-tip";
import { AmountInput } from "@/registry/ui/amount-input";

/* In a field: the hint under the control says what to enter (the first choice); the info mark adds
   the optional "why" after the label. */
export function SalaryField() {
  return (
    <AmountInput
      label="Gross monthly salary"
      hint="Before tax, as on your payslip"
      required
      info={<InfoTip mode="popover" label="Why we ask for your salary" title="Why we ask for your salary" content="Your pension and your contributions are worked out from it: 8% of it each month, half from you and half from your employer." />}
    />
  );
}
