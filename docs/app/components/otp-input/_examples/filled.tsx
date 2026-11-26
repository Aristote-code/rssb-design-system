import { OtpInput } from "@/registry/ui/otp-input";

export function FilledCode() {
  return <OtpInput label="Verification code" hint="Enter the 6-digit code we sent to the number ending 4512" name="code" defaultValue="417698" />;
}
