import { OtpInput } from "@/registry/ui/otp-input";

export function TooManyTries() {
  return (
    <OtpInput
      label="Verification code"
      hint="You entered a wrong code 5 times. For your safety, you can try again in 15 minutes."
      name="code"
      disabled
    />
  );
}
