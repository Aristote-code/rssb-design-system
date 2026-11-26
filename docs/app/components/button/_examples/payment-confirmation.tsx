"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";

export default function PaymentConfirmation() {
  const [paying, setPaying] = React.useState(false);
  const [message, setMessage] = React.useState("");

  function pay() {
    setPaying(true);
    setMessage("Processing your payment…");
    // Start the payment here. This one waits two seconds.
    window.setTimeout(() => {
      setPaying(false);
      setMessage("Payment received. Your receipt is in Payments.");
    }, 2000);
  }

  return (
    <div className="flex w-full max-w-measure-narrow flex-col gap-24 rounded-lg border border-default bg-surface p-24">
      <h4 className="text-content-bold text-primary">Confirm your payment</h4>
      <dl className="grid grid-cols-2 gap-8 text-caption-regular">
        <dt className="text-secondary">Contribution</dt>
        <dd className="text-primary">Pension</dd>
        <dt className="text-secondary">Period</dt>
        <dd className="text-primary">November 2026</dd>
        <dt className="text-secondary">Amount</dt>
        <dd className="text-caption-bold text-primary">45,000 RWF</dd>
      </dl>
      <div className="flex flex-wrap justify-end gap-8">
        <Button variant="outline">Change amount</Button>
        <Button leadingIcon="card-send" loading={paying} onClick={pay}>
          Pay 45,000 RWF
        </Button>
      </div>
      <p role="status" className="text-caption-regular text-secondary">
        {message}
      </p>
    </div>
  );
}
