import { AuthLayout } from "@/registry/ui/auth-layout";
import { Button } from "@/registry/ui/button";
import { FeaturedIcon } from "@/registry/ui/featured-icon";

/* The end of a reset: a success state page. */
export function PasswordChanged() {
  return (
    <AuthLayout titleAs="h2"
      logo={<img src="/rssb-logo.svg" alt="RSSB" />}
      icon={<FeaturedIcon icon="tick-circle" tone="success" size="lg" />}
      title="Password changed"
      description="Sign in with your new password. We sent a confirmation to the number ending 4512."
    >
      <Button className="w-full">Sign in</Button>
    </AuthLayout>
  );
}
