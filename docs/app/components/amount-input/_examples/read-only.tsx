"use client";

import { AmountInput } from "@/registry/ui/amount-input";

export function ReadOnlyAmount() {
  return <AmountInput label="Approved amount in RWF" defaultValue={1250000} readOnly name="approved" />;
}
