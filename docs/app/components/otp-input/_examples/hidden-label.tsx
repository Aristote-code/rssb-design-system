import { OtpInput } from "@/registry/ui/otp-input";

/* The heading right above says what the code is, so the label is for screen readers only. */
export function CodeUnderHeading() {
  return (
    <section aria-labelledby="code-heading" className="grid gap-16">
      <h4 id="code-heading" className="text-feature-bold text-primary">
        Enter the code we sent you
      </h4>
      <OtpInput label="Verification code" hideLabel hint="We sent a 6-digit code to the number ending 4512" name="code" />
    </section>
  );
}
