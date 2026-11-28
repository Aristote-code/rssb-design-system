"use client";

import { AmountInput } from "@/registry/ui/amount-input";

export function AmountSizes() {
  return (
    <div className="flex flex-col gap-16">
      <AmountInput label="Small, amount in RWF" size="sm" hideNecessity />
      <AmountInput label="Medium, amount in RWF" hideNecessity />
      <AmountInput label="Large, amount in RWF" size="lg" hideNecessity />
    </div>
  );
}
