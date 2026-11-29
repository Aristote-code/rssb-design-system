"use client";

import * as React from "react";
import { ActionFooter } from "@/registry/ui/action-footer";
import { AmountInput } from "@/registry/ui/amount-input";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";
import { PhoneInput } from "@/registry/ui/phone-input";
import { SummaryTotal } from "@/registry/ui/summary-total";

/* L5 payment on a phone: a member saves into Ejo Heza. The amount, the number that pays, the total
   with the government's top-up, and Pay with the amount in the sticky footer. */
export function EjoHezaTopUpPhone() {
  const [amount, setAmount] = React.useState<number | null>(20000);
  const [phone, setPhone] = React.useState<string | null>("+250788412903");
  const shown = (amount ?? 0).toLocaleString("en-US");
  return (
    <form noValidate className="flex flex-col gap-24" onSubmit={(e) => e.preventDefault()}>
      <PageHeader titleAs="h2" backHref="#home" backLabel="Home" title="Save in Ejo Heza" description="Any amount from RWF 1,000." />
      <AmountInput label="How much" required min={1000} value={amount} onValueChange={setAmount} size="lg" />
      <PhoneInput label="Mobile money number" hint="MTN or Airtel, in your name" required value={phone} onValueChange={setPhone} size="lg" />
      <SummaryTotal titleAs="h3" title="Your saving" items={[{ label: "You pay", value: `RWF ${shown}` }, { label: "Government top-up (50%)", value: `RWF ${((amount ?? 0) / 2).toLocaleString("en-US")}` }]} label="Added to your savings" value={`RWF ${((amount ?? 0) * 1.5).toLocaleString("en-US")}`} />
      <ActionFooter position="sticky">
        <Button type="submit">{`Pay RWF ${shown}`}</Button>
      </ActionFooter>
    </form>
  );
}
