"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Input } from "@/registry/ui/input";
import { OtpInput, OtpResend } from "@/registry/ui/otp-input";

/* Stand in for the RSSB service: in this example the right code is 246810. */
const checkCode = (code: string) => new Promise<boolean>((resolve) => setTimeout(() => resolve(code === "246810"), 1200));
const sendCode = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

export function ResetPassword() {
  const codeField = React.useRef<HTMLInputElement>(null);
  const passwordField = React.useRef<HTMLInputElement>(null);
  const [step, setStep] = React.useState<"code" | "password">("code");
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [verifying, setVerifying] = React.useState(false);
  const [password, setPassword] = React.useState("");
  const [passwordError, setPasswordError] = React.useState<string>();
  const [saved, setSaved] = React.useState(false);

  // After the code is accepted, the next field takes focus.
  React.useEffect(() => {
    if (step === "password") passwordField.current?.focus();
  }, [step]);

  async function verify(value: string) {
    if (verifying) return;
    if (value.length < 6) {
      setError("Enter all 6 digits of the code");
      codeField.current?.focus();
      return;
    }
    setError(undefined);
    setVerifying(true);
    const ok = await checkCode(value);
    setVerifying(false);
    if (ok) {
      setStep("password");
    } else {
      setError("The code is not correct. Check the SMS and try again");
      codeField.current?.focus();
    }
  }

  if (step === "password") {
    return (
      <form
        noValidate
        className="grid gap-24"
        onSubmit={(event) => {
          event.preventDefault();
          if (password.length < 8) {
            setPasswordError("Enter a password of at least 8 characters");
            passwordField.current?.focus();
            return;
          }
          setSaved(true);
        }}
      >
        <Input
          ref={passwordField}
          label="New password"
          hint="At least 8 characters. Use words that are easy for you to remember and hard for others to guess."
          required
          type="password"
          name="newPassword"
          autoComplete="new-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setPasswordError(undefined);
            setSaved(false);
          }}
          error={passwordError}
        />
        <div className="flex">
          <Button type="submit" size="lg">
            Save password
          </Button>
        </div>
        <p role="status" className="flex gap-4 text-caption-medium text-success">
          {saved ? (
            <>
              <Icon name="status-success" size={16} className="mt-2" />
              Your new password is saved. Sign in with it next time.
            </>
          ) : null}
        </p>
      </form>
    );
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
        ref={codeField}
        label="Verification code"
        hint="To reset your password, enter the 6-digit code we sent to the number ending 4512"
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
      <div className="flex">
        <Button type="submit" size="lg" loading={verifying}>
          Continue
        </Button>
      </div>
    </form>
  );
}
