"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { OtpInput, OtpResend } from "@/registry/ui/otp-input";

/* Stand in for the RSSB service: in this example the right SMS code is 246810 and the right
   recovery code is 7KQ2M9XA. */
const checkCode = (code: string) => new Promise<boolean>((resolve) => setTimeout(() => resolve(code === "246810" || code.toUpperCase() === "7KQ2M9XA"), 1200));
const sendCode = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

const link = "rounded-sm text-link underline hover:text-link-hover focus-visible:focus-ring";

export function EmployerTwoStep() {
  const field = React.useRef<HTMLInputElement>(null);
  const [method, setMethod] = React.useState<"sms" | "recovery">("sms");
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [verifying, setVerifying] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const length = method === "sms" ? 6 : 8;

  function switchTo(next: "sms" | "recovery") {
    setMethod(next);
    setCode("");
    setError(undefined);
    requestAnimationFrame(() => field.current?.focus());
  }

  async function verify(value: string) {
    if (verifying) return;
    if (value.length < length) {
      setError(method === "sms" ? "Enter all 6 digits of the code" : "Enter all 8 characters of the recovery code");
      field.current?.focus();
      return;
    }
    setError(undefined);
    setVerifying(true);
    const ok = await checkCode(value);
    setVerifying(false);
    if (ok) {
      setDone(true);
    } else {
      setError(method === "sms" ? "The code is not correct. Check the SMS and try again" : "This recovery code is not correct or was already used. Try another one");
      field.current?.focus();
    }
  }

  return (
    <form
      noValidate
      aria-labelledby="two-step-title"
      className="grid gap-24 rounded-lg border border-default bg-surface p-24"
      onSubmit={(event) => {
        event.preventDefault();
        verify(code);
      }}
    >
      <div className="grid gap-4">
        <h4 id="two-step-title" className="text-feature-bold text-primary">
          Two-step verification
        </h4>
        <p className="text-content-regular text-secondary">Employer portal, signing in as the administrator of Umucyo Builders Ltd</p>
      </div>
      {method === "sms" ? (
        <OtpInput
          key="sms"
          ref={field}
          size="md"
          label="Verification code"
          hint="Enter the 6-digit code we sent to the number ending 0917"
          hintAction={
            <a
              href="#employer-two-step"
              className={link}
              onClick={(event) => {
                event.preventDefault();
                switchTo("recovery");
              }}
            >
              Use a recovery code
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
          resend={<OtpResend wait={60} onResend={sendCode} />}
        />
      ) : (
        <OtpInput
          key="recovery"
          ref={field}
          size="md"
          length={8}
          charset="alphanumeric"
          label="Recovery code"
          hint="One of the 8-character codes you saved when you turned on two-step verification. Each code works once."
          hintAction={
            <a
              href="#employer-two-step"
              className={link}
              onClick={(event) => {
                event.preventDefault();
                switchTo("sms");
              }}
            >
              Use a code by SMS
            </a>
          }
          name="recoveryCode"
          value={code}
          onValueChange={(value) => {
            setCode(value);
            setError(undefined);
          }}
          onComplete={verify}
          verifying={verifying}
          error={error}
        />
      )}
      <div className="flex">
        <Button type="submit" loading={verifying}>
          Verify code
        </Button>
      </div>
      <p role="status" className="flex gap-4 text-caption-medium text-success">
        {done ? (
          <>
            <Icon name="status-success" size={16} className="mt-2" />
            You are signed in to the employer portal
          </>
        ) : null}
      </p>
    </form>
  );
}
