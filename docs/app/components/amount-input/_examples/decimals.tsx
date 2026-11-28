"use client";

import { AmountInput } from "@/registry/ui/amount-input";

export function DollarAmount() {
  return <AmountInput label="Amount in USD" currency="USD" decimals={2} hint="As on your bank transfer" name="amountUsd" />;
}
