"use client";

import { AmountInput } from "@/registry/ui/amount-input";

export function SavingLimits() {
  return <AmountInput label="Monthly saving in RWF" hint="From RWF 1,000 to RWF 5,000,000" min={1000} max={5000000} required name="saving" />;
}
