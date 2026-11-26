import { Button } from "@/registry/ui/button";
import { OtpInput } from "@/registry/ui/otp-input";

/* The code is being checked: busy read-only cells and a loading Verify code button. */
export function CheckingCode() {
  return (
    <div className="grid gap-24">
      <OtpInput label="Verification code" hint="Enter the 6-digit code we sent to the number ending 4512" name="code" defaultValue="417698" verifying />
      <div className="flex">
        <Button size="lg" loading>
          Verify code
        </Button>
      </div>
    </div>
  );
}
