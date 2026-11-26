"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { OtpInput, OtpResend } from "@/registry/ui/otp-input";

/* Interactive cases for tests/otp-input.test.mjs. The right code is 246810. */
const checkCode = (code: string) => new Promise<boolean>((resolve) => setTimeout(() => resolve(code === "246810"), 400));
const sendCode = () => new Promise<void>((resolve) => setTimeout(resolve, 200));

/** Auto-check: counts onComplete calls and shows the cleaned value, for the test to read. */
export function FxAutoCheck() {
  const field = React.useRef<HTMLInputElement>(null);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [verifying, setVerifying] = React.useState(false);
  const [completes, setCompletes] = React.useState(0);
  const [accepted, setAccepted] = React.useState(false);

  async function verify(value: string) {
    if (verifying) return;
    if (value.length < 6) {
      setError("Enter all 6 digits of the code");
      field.current?.focus();
      return;
    }
    setError(undefined);
    setVerifying(true);
    const ok = await checkCode(value);
    setVerifying(false);
    if (ok) setAccepted(true);
    else {
      setError("The code is not correct. Check the SMS and try again");
      field.current?.focus();
    }
  }

  return (
    <form
      noValidate
      className="grid gap-16"
      onSubmit={(event) => {
        event.preventDefault();
        verify(code);
      }}
    >
      <OtpInput
        ref={field}
        id="fx-check"
        label="Verification code"
        hint="Enter the 6-digit code we sent to the number ending 4512"
        name="code"
        value={code}
        onValueChange={(value) => {
          setCode(value);
          setError(undefined);
          setAccepted(false);
        }}
        onComplete={(value) => {
          setCompletes((n) => n + 1);
          verify(value);
        }}
        verifying={verifying}
        error={error}
      />
      <div className="flex">
        <Button id="fx-check-submit" type="submit" size="lg" loading={verifying}>
          Verify code
        </Button>
      </div>
      <p className="text-caption-regular text-muted" data-fx="state" data-value={code} data-completes={completes} data-accepted={accepted ? "yes" : "no"}>
        Value {code || "empty"}, completed {completes} times
      </p>
    </form>
  );
}

/** Resend after a short wait (2 seconds). */
export function FxResend() {
  return <OtpInput id="fx-resend" label="Verification code" hint="Enter the 6-digit code we sent to the number ending 4512" defaultValue="417" resend={<OtpResend wait={2} onResend={sendCode} />} />;
}

/** Resend with a long wait, for the announcement thresholds (the test drives the clock). */
export function FxResendLong() {
  return <OtpInput id="fx-resend-long" label="Verification code" size="md" resend={<OtpResend wait={75} onResend={sendCode} />} />;
}
