"use client";

import { AmountInput } from "@/registry/ui/amount-input";

export function FilledAmount() {
  return <AmountInput label="Monthly salary in RWF" defaultValue={485000} required name="salary" />;
}
