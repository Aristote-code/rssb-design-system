import { Alert } from "@/registry/ui/alert";
import { AuthLayout } from "@/registry/ui/auth-layout";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Link } from "@/registry/ui/link";

/* A failed sign-in: an Alert above the fields that never says which part was wrong. */
export function SignInError() {
  return (
    <AuthLayout titleAs="h2" logo={<img src="/rssb-logo.svg" alt="RSSB" />} title="Sign in" description="Use your National ID or phone number.">
      <Alert variant="error" live="assertive" title="National ID or password is wrong">
        Check both and try again. After 2 more tries your account is locked for 30 minutes.
      </Alert>
      <Input required label="National ID" inputMode="numeric" autoComplete="username" defaultValue="1199580023450022" />
      <Input required label="Password" type="password" autoComplete="current-password" />
      <div className="flex justify-end">
        <Link href="#forgot">Forgot password?</Link>
      </div>
      <Button className="w-full">Sign in</Button>
    </AuthLayout>
  );
}
