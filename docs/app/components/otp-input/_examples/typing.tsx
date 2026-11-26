import { OtpInput } from "@/registry/ui/otp-input";

/* Three digits typed: the fourth cell has focus, with the caret bar. */
export function TypingCode() {
  return <OtpInput label="Verification code" hint="Enter the 6-digit code we sent to the number ending 4512" name="code" defaultValue="417" />;
}
