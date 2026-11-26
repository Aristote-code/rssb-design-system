import { Button } from "@/registry/ui/button";
import { OtpInput } from "@/registry/ui/otp-input";

export function WrongCode() {
  return (
    <div className="grid gap-24">
      <OtpInput
        label="Verification code"
        hint="Enter the 6-digit code we sent to the number ending 4512"
        name="code"
        defaultValue="417690"
        error="The code is not correct. Check the SMS and try again"
      />
      <div className="flex">
        <Button size="lg">Verify code</Button>
      </div>
    </div>
  );
}
