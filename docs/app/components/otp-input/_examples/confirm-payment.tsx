"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { OtpInput, OtpResend } from "@/registry/ui/otp-input";

/* Stand in for the RSSB payment service: in this example the right code is 246810. */
const checkCode = (code: string) => new Promise<boolean>((resolve) => setTimeout(() => resolve(code === "246810"), 1200));
const sendCode = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

export function ConfirmPayment() {
  const field = React.useRef<HTMLInputElement>(null);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [verifying, setVerifying] = React.useState(false);
  const [paid, setPaid] = React.useState(false);

  async function confirm(value: string) {
    if (verifying || paid) return;
    if (value.length < 6) {
      setError("Enter all 6 digits of the code");
      field.current?.focus();
      return;
    }
    setError(undefined);
    setVerifying(true);
    const ok = await checkCode(value);
    setVerifying(false);
    if (ok) {
      setPaid(true);
    } else {
      setError("The code is not correct. Check the SMS and try again");
      field.current?.focus();
    }
  }

  return (
    <form
      noValidate
      aria-labelledby="payment-title"
      className="grid gap-24 rounded-lg border border-default bg-surface p-24"
      onSubmit={(event) => {
        event.preventDefault();
        confirm(code);
      }}
    >
      <div className="grid gap-4">
        <h4 id="payment-title" className="text-feature-bold text-primary">
          Confirm your payment
        </h4>
        <p className="text-content-regular text-secondary">Ejo Heza voluntary contribution for November 2026</p>
      </div>
      <dl className="grid gap-8 border-y border-default py-16">
        <div className="flex flex-wrap justify-between gap-8">
          <dt className="text-caption-regular text-secondary">Amount</dt>
          <dd className="text-content-bold text-primary">45,000 RWF</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-8">
          <dt className="text-caption-regular text-secondary">Paid from</dt>
          <dd className="text-content-regular text-primary">Mobile money, number ending 4512</dd>
        </div>
      </dl>
      <OtpInput
        ref={field}
        label="Payment code"
        hint="To pay 45,000 RWF, enter the 6-digit code we sent to the number ending 4512"
        name="paymentCode"
        value={code}
        onValueChange={(value) => {
          setCode(value);
          setError(undefined);
        }}
        onComplete={confirm}
        verifying={verifying}
        error={error}
        resend={<OtpResend wait={60} onResend={sendCode} />}
      />
      <div className="flex">
        <Button type="submit" size="lg" loading={verifying}>
          Confirm payment
        </Button>
      </div>
      <p role="status" className="flex gap-4 text-caption-medium text-success">
        {paid ? (
          <>
            <Icon name="status-success" size={16} className="mt-2" />
            We received your payment of 45,000 RWF
          </>
        ) : null}
      </p>
    </form>
  );
}
