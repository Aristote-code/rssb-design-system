import { AuthLayout } from "@/registry/ui/auth-layout";
import { Button } from "@/registry/ui/button";
import { FeaturedIcon } from "@/registry/ui/featured-icon";
import { Link } from "@/registry/ui/link";

/* A locked account: say for how long and how to unlock it; the form is replaced, not disabled. */
export function Locked() {
  return (
    <AuthLayout titleAs="h2"
      logo={<img src="/rssb-logo.svg" alt="RSSB" />}
      icon={<FeaturedIcon icon="lock" tone="warning" size="lg" />}
      title="Your account is locked"
      description="Too many wrong passwords. Try again after 10:45, or reset your password now."
      footer={
        <>
          Need help? Call RSSB on <Link href="tel:4044">4044</Link>
        </>
      }
    >
      <Button className="w-full">Reset password</Button>
      <Button variant="outline" className="w-full">
        Back to sign in
      </Button>
    </AuthLayout>
  );
}
