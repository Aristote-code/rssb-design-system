import { OtpInput } from "@/registry/ui/otp-input";

export function FourDigitCode() {
  return <OtpInput length={4} label="Verification code" hint="Enter the 4-digit code we sent to the number ending 4512" name="code" />;
}
