"use client";

import { AmountInput } from "@/registry/ui/amount-input";

export function DisabledAmount() {
  return (
    <div className="flex flex-col gap-8">
      <AmountInput label="Amount to pay in RWF" defaultValue={45000} disabled />
      <p className="m-0 text-caption-regular text-muted">Choose how you will pay first.</p>
    </div>
  );
}
