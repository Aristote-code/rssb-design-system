"use client";

import { OtpInput, OtpResend } from "@/registry/ui/otp-input";

/* Stands in for the RSSB service that sends the SMS. */
const sendCode = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

export function ResendCode() {
  return (
    <OtpInput
      label="Verification code"
      hint="Enter the 6-digit code we sent to the number ending 4512"
      name="code"
      resend={<OtpResend wait={45} onResend={sendCode} />}
    />
  );
}
