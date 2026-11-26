"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Radio, RadioGroup } from "@/registry/ui/radio";

const ERROR = "Select how you want to receive your pension";

export function PensionPaymentStep() {
  const [method, setMethod] = React.useState("");
  const [error, setError] = React.useState("");
  const [saved, setSaved] = React.useState("");
  const first = React.useRef<HTMLInputElement>(null);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!method) {
      setError(ERROR);
      setSaved("");
      // A short form: focus moves to the first option, which reads the question and the error.
      first.current?.focus();
      return;
    }
    setSaved("Your payment method is saved.");
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <RadioGroup
        legend="How do you want to receive your pension?"
        hint="You can change this later in your profile"
        name="pensionPayment"
        required
        error={error}
        value={method}
        onValueChange={(next) => {
          setMethod(next);
          setError(""); // valid as soon as an option is chosen
          setSaved("");
        }}
      >
        <Radio ref={first} value="bank" label="Bank account" description="Paid on the 25th of each month to an account in your name" />
        <Radio value="mtn" label="MTN Mobile Money" />
        <Radio value="airtel" label="Airtel Money" />
      </RadioGroup>
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Save and continue</Button>
        <p role="status" className="m-0 text-content-regular text-success">
          {saved}
        </p>
      </div>
    </form>
  );
}
