"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { OtpInput, OtpResend } from "@/registry/ui/otp-input";

/* Stand in for the RSSB service: in this example the right code is 246810. */
const checkCode = (code: string) => new Promise<boolean>((resolve) => setTimeout(() => resolve(code === "246810"), 1200));
const sendCode = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

/* A phone screen: lg cells and an lg Verify code button across the width. */
export function PensionStatementOnPhone() {
  const field = React.useRef<HTMLInputElement>(null);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [verifying, setVerifying] = React.useState(false);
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
      <div className="grid gap-8">
        <h4 className="text-feature-bold text-primary">Confirm it is you</h4>
        <p className="text-content-regular text-secondary">Your pension statement holds personal details. We sent you a code by SMS to keep it safe.</p>
      </div>
      <OtpInput
        ref={field}
        label="Verification code"
        hint="Enter the 6-digit code we sent to the number ending 4512"
        hintAction={
          <a href="#mobile-layout" className="rounded-sm text-link underline hover:text-link-hover focus-visible:focus-ring">
            Change number
          </a>
        }
        name="code"
        value={code}
        onValueChange={(value) => {
          setCode(value);
          setError(undefined);
        }}
        onComplete={verify}
        verifying={verifying}
        error={error}
        resend={<OtpResend wait={45} onResend={sendCode} />}
      />
      <Button type="submit" size="lg" loading={verifying} className="w-full">
        Verify code
      </Button>
      <p role="status" className="flex gap-4 text-caption-medium text-success">
        {accepted ? (
          <>
            <Icon name="status-success" size={16} className="mt-2" />
            Code accepted. Opening your statement
          </>
        ) : null}
      </p>
    </form>
  );
}
