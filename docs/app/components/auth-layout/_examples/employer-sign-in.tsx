import { AuthLayout } from "@/registry/ui/auth-layout";
import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";
import { Input } from "@/registry/ui/input";
import { Link } from "@/registry/ui/link";

/* Employer portal: sign in with the employer number and the user's email. */
export function EmployerSignIn() {
  return (
    <AuthLayout titleAs="h2"
      logo={<img src="/rssb-logo.svg" alt="RSSB" />}
      title="Employer portal"
      description="Declare salaries and pay contributions."
      footer={
        <>
          Not registered yet? <Link href="#register-employer">Register your company</Link>
        </>
      }
    >
      <Input required label="Employer number" autoComplete="organization" placeholder="EMP-0012345" />
      <Input required label="Email" type="email" autoComplete="username" />
      <Input required label="Password" type="password" autoComplete="current-password" />
      <div className="flex flex-wrap items-center justify-between gap-12">
        <Checkbox label="Keep me signed in for 8 hours" />
        <Link href="#forgot">Forgot password?</Link>
      </div>
      <Button className="w-full">Sign in</Button>
    </AuthLayout>
  );
}
