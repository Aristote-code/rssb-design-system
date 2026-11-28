"use client";

import { AmountInput } from "@/registry/ui/amount-input";

export function ContributionAmount() {
  return <AmountInput label="Contribution amount in RWF" hint="The amount on your payment slip" required name="amount" />;
}
