import { Button } from "@/registry/ui/button";
import { ErrorPage } from "@/registry/ui/error-page";

/* Maintenance (503): when the service is back, and where to check. */
export function Maintenance() {
  return (
    <ErrorPage
      titleAs="h2"
      kind="maintenance"
      description="The employer portal is down for planned maintenance until 06:00 on Sunday 30 November. Declarations due on 15 December are not affected."
      actions={<Button leadingIcon="global">Check service status</Button>}
    />
  );
}
