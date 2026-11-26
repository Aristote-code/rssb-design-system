import { OtpInput } from "@/registry/ui/otp-input";

/* 8 characters, letters and digits, drawn 4 + 4. */
export function RecoveryCode() {
  return (
    <OtpInput
      length={8}
      charset="alphanumeric"
      size="md"
      label="Recovery code"
      hint="One of the 8-character codes you saved when you turned on two-step verification"
      name="recoveryCode"
      defaultValue="7KQ2M9XA"
    />
  );
}
