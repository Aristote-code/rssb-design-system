"use client";

import { AuthLayout } from "@/registry/ui/auth-layout";
import { Button } from "@/registry/ui/button";
import { FeaturedIcon } from "@/registry/ui/featured-icon";
import { Link } from "@/registry/ui/link";
import { OtpInput, OtpResend } from "@/registry/ui/otp-input";

/* Verify the code: the OtpInput with its resend timer. */
export function VerifyCode() {
  return (
    <AuthLayout titleAs="h2"
      logo={<img src="/rssb-logo.svg" alt="RSSB" />}
      icon={<FeaturedIcon icon="sms" size="lg" />}
      title="Enter the code"
      description="We sent a 6-digit code to the number ending 4512."
      footer={<Link href="#sign-in" arrow="back">Back to sign in</Link>}
    >
      <OtpInput label="Verification code" hideLabel name="code" resend={<OtpResend wait={45} onResend={() => {}} />} />
      <Button className="w-full">Verify</Button>
    </AuthLayout>
  );
}
