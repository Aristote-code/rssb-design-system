import { AuthLayout } from "@/registry/ui/auth-layout";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Link } from "@/registry/ui/link";

/* Forgot password: one field, then a code by SMS. */
export function ForgotPassword() {
  return (
    <AuthLayout titleAs="h2"
      logo={<img src="/rssb-logo.svg" alt="RSSB" />}
      title="Reset your password"
      description="Enter your National ID. We will send a code to the phone number on your account."
      footer={<Link href="#sign-in" arrow="back">Back to sign in</Link>}
    >
      <Input required label="National ID" inputMode="numeric" autoComplete="username" />
      <Button className="w-full">Send code</Button>
    </AuthLayout>
  );
}
