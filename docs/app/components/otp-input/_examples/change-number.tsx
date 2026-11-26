import { OtpInput } from "@/registry/ui/otp-input";

/* In a product the link goes back to the phone number step. */
export function ChangeNumber() {
  return (
    <OtpInput
      label="Verification code"
      hint="Enter the 6-digit code we sent to 0788 123 456"
      hintAction={
        <a href="#change-number" className="rounded-sm text-link underline hover:text-link-hover focus-visible:focus-ring">
          Change number
        </a>
      }
      name="code"
    />
  );
}
