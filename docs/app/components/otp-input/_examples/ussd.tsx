import { OtpInput } from "@/registry/ui/otp-input";

/* For members without a smartphone or mobile data: the code comes from a USSD menu. */
export function CodeByUssd() {
  return (
    <OtpInput
      label="Verification code"
      hint={
        <>
          Dial <span className="text-caption-bold">*876*4044#</span> from the phone number registered with RSSB, then enter the 6-digit code you
          receive
        </>
      }
      name="code"
    />
  );
}
