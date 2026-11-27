"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { CardSelectable } from "@/registry/ui/card";
import { Input } from "@/registry/ui/input";
import { Radio, RadioGroup } from "@/registry/ui/radio";

export function DeclarationPayment() {
  const [method, setMethod] = React.useState("");
  const [error, setError] = React.useState("");
  const [status, setStatus] = React.useState("");
  const first = React.useRef<HTMLInputElement>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!method) {
      setError("Select how you will pay the November declaration");
      setStatus("");
      first.current?.focus();
      return;
    }
    setStatus("Payment method chosen. Next, check the amount.");
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <RadioGroup
        legend="How will you pay the November declaration?"
        hint="RWF 12,450,000 for 128 employees"
        name="declarationPayment"
        required
        error={error}
        value={method}
        onValueChange={(next) => {
          setMethod(next);
          setError("");
        }}
      >
        <CardSelectable>
          <Radio
            ref={first}
            value="momo"
            label="MTN Mobile Money"
            description="Up to RWF 15,000,000, confirmed at once"
            reveal={<Input label="Number to charge" hint="You confirm the payment on this phone" type="tel" name="declarationMomo" autoComplete="tel" required />}
          />
        </CardSelectable>
        <CardSelectable>
          <Radio value="bank" label="Bank transfer" description="Use the reference on the next page; takes up to 2 working days" />
        </CardSelectable>
      </RadioGroup>
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Continue</Button>
        <p role="status" className="m-0 text-caption-regular text-secondary">
          {status}
        </p>
      </div>
    </form>
  );
}
