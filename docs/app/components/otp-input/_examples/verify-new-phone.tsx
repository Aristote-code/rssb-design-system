"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Input } from "@/registry/ui/input";
import { OtpInput, OtpResend } from "@/registry/ui/otp-input";

/* Stand in for the RSSB service: in this example the right code is 246810. */
const checkCode = (code: string) => new Promise<boolean>((resolve) => setTimeout(() => resolve(code === "246810"), 1200));
const sendCode = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

export function VerifyNewPhone() {
  const phoneField = React.useRef<HTMLInputElement>(null);
  const codeField = React.useRef<HTMLInputElement>(null);
  const [step, setStep] = React.useState<"phone" | "code">("phone");
  const [phone, setPhone] = React.useState("");
  const [phoneError, setPhoneError] = React.useState<string>();
  const [sending, setSending] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [verifying, setVerifying] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  // Each step starts in its field: the code field after the SMS is sent, the number after Change number.
  const moved = React.useRef(false);
  React.useEffect(() => {
    if (!moved.current) return;
    (step === "code" ? codeField : phoneField).current?.focus();
  }, [step]);

  async function sendTo(event: React.FormEvent) {
    event.preventDefault();
    const value = phone.trim();
    if (!value) return fail("Enter your new phone number");
    if (!/^\+?[0-9 ]{9,15}$/.test(value)) return fail("Enter a phone number, like 0788 123 456 or +250 788 123 456");
    setPhoneError(undefined);
    setSending(true);
    await sendCode();
    setSending(false);
    setCode("");
    setError(undefined);
    moved.current = true;
    setStep("code");
  }

  function fail(message: string) {
    setPhoneError(message);
    phoneField.current?.focus();
  }

  async function verify(value: string) {
    if (verifying || saved) return;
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
      setSaved(true);
    } else {
      setError("The code is not correct. Check the SMS and try again");
      codeField.current?.focus();
    }
  }

  if (step === "phone") {
    return (
      <form noValidate className="grid gap-24" onSubmit={sendTo}>
        <Input
          ref={phoneField}
          label="New phone number"
          hint="For a number outside Rwanda, start with + and the country code"
          required
          type="tel"
          name="phone"
          autoComplete="tel"
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value);
            setPhoneError(undefined);
          }}
          error={phoneError}
        />
        <div className="flex">
          <Button type="submit" size="lg" loading={sending}>
            Send code
          </Button>
        </div>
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
        hint={`Enter the 6-digit code we sent to ${phone.trim()}`}
        hintAction={
          // In a product this links back to the phone number step.
          <a
            href="#verify-new-phone"
            className="rounded-sm text-link underline hover:text-link-hover focus-visible:focus-ring"
            onClick={(event) => {
              event.preventDefault();
              setSaved(false);
              setStep("phone");
            }}
          >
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
      <div className="flex">
        <Button type="submit" size="lg" loading={verifying}>
          Confirm number
        </Button>
      </div>
      <p role="status" className="flex gap-4 text-caption-medium text-success">
        {saved ? (
          <>
            <Icon name="status-success" size={16} className="mt-2" />
            Your phone number is now {phone.trim()}
          </>
        ) : null}
      </p>
    </form>
  );
}
