"use client";

import { AmountInput } from "@/registry/ui/amount-input";

export function InvoiceTotal() {
  return <AmountInput label="Invoice total in RWF" hint="Medicines and consultation, before the member's share" required name="invoiceTotal" />;
}
