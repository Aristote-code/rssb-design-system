"use client";

import * as React from "react";
import { PhoneInput } from "@/registry/ui/phone-input";

export function MobileMoneyNumber() {
  const [phone, setPhone] = React.useState<string | null>(null);
  return (
    <div className="flex flex-col gap-8">
      <PhoneInput label="Mobile money number" hint="MTN or Airtel, in your name" size="lg" required value={phone} onValueChange={setPhone} name="momo" />
      <p className="m-0 text-caption-regular text-muted">Will be charged: {phone ?? "no number yet"}</p>
    </div>
  );
}
