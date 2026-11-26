"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { OtpInput } from "@/registry/ui/otp-input";

/* Stands in for the RSSB service: in this example the right code is 246810. */
const checkCode = (code: string) => new Promise<boolean>((resolve) => setTimeout(() => resolve(code === "246810"), 1200));

export function AutoCheck() {
  const field = React.useRef<HTMLInputElement>(null);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [verifying, setVerifying] = React.useState(false);
  const [accepted, setAccepted] = React.useState(false);

  // Runs when the last digit arrives and when Verify code is pressed.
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
    if (ok) {
      setAccepted(true);
    } else {
      setError("The code is not correct. Check the SMS and try again");
      field.current?.focus();
    }
  }

  return (
    <form
      noValidate
      className="grid gap-24"
      onSubmit={(event) => {
        event.preventDefault();
        verify(code);
      }}
    >
      <OtpInput
        ref={field}
        label="Verification code"
        hint="Enter the 6-digit code we sent to the number ending 4512"
        name="code"
        value={code}
        onValueChange={(value) => {
          setCode(value);
          setError(undefined);
          setAccepted(false);
        }}
        onComplete={verify}
        verifying={verifying}
        error={error}
      />
      <div className="flex">
        <Button type="submit" size="lg" loading={verifying}>
          Verify code
        </Button>
      </div>
      <p role="status" className="flex gap-4 text-caption-medium text-success">
        {accepted ? (
          <>
            <Icon name="status-success" size={16} className="mt-2" />
            Code accepted
          </>
        ) : null}
      </p>
    </form>
  );
}
