"use client";

import * as React from "react";
import { OtpInput, OtpResend } from "@/registry/ui/otp-input";

/* Stands in for the RSSB service that sends the SMS. */
const sendCode = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

export function ExpiredCode() {
  const [code, setCode] = React.useState("417698");
  const [error, setError] = React.useState<string | undefined>("The code has expired. Send a new code");

  return (
    <OtpInput
      label="Verification code"
      hint="Enter the 6-digit code we sent to the number ending 4512"
      name="code"
      value={code}
      onValueChange={(value) => {
        setCode(value);
        setError(undefined);
      }}
      error={error}
      resend={<OtpResend wait={0} onResend={sendCode} />}
    />
  );
}
