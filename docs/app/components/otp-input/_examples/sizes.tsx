import { Button } from "@/registry/ui/button";
import { OtpInput } from "@/registry/ui/otp-input";

/* md (40) beside an md Button on desktop; lg (48, the default) beside an lg Button on phones. */
export function CodeSizes() {
  return (
    <div className="grid gap-32">
      <div className="flex flex-wrap items-end gap-8">
        <OtpInput size="md" label="Verification code" name="codeMd" />
        <Button size="md">Verify code</Button>
      </div>
      <div className="flex flex-wrap items-end gap-8">
        <OtpInput size="lg" label="Verification code" name="codeLg" />
        <Button size="lg">Verify code</Button>
      </div>
    </div>
  );
}
