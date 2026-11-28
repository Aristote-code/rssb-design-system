"use client";

import { AmountInput } from "@/registry/ui/amount-input";

export function AmountError() {
  return <AmountInput label="Claim amount in RWF" required error="Enter the amount on the medical invoice" />;
}
