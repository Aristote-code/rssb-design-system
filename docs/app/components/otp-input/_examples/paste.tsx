import { OtpInput } from "@/registry/ui/otp-input";

export function PasteCode() {
  return (
    <div className="grid gap-24">
      {/* A text message as a phone shows it: copy the whole message and paste it in the field. */}
      <div className="grid max-w-measure-narrow gap-4 rounded-lg bg-subtle p-16">
        <p className="text-caption-bold text-secondary">RSSB</p>
        <p className="text-content-regular text-primary">Your RSSB verification code is 417 698. It expires in 10 minutes. Never share it.</p>
      </div>
      <OtpInput label="Verification code" hint="Enter the 6-digit code we sent to the number ending 4512" name="code" />
    </div>
  );
}
