import { Button } from "@/registry/ui/button";
import { ErrorPage } from "@/registry/ui/error-page";

/* No access (403): say how to get access. */
export function Forbidden() {
  return (
    <ErrorPage
      titleAs="h2"
      kind="forbidden"
      description="Claims approval is open to claims officers. If you need it for your work, ask your branch manager to add the role to your account."
      actions={
        <>
          <Button variant="outline" leadingIcon="arrow-left">Go back</Button>
          <Button leadingIcon="message-text">Request access</Button>
        </>
      }
    />
  );
}
