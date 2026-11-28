import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";

export function AccountSuspendedBanner() {
  return (
    <Alert
      layout="banner"
      variant="error"
      title="Account suspended"
      actions={
        <>
          <Button variant="outline" size="sm">
            Contact us
          </Button>
          <Button variant="secondary" size="sm">
            Pay 1,284,000 RWF
          </Button>
        </>
      }
    >
      Contributions for August to October are unpaid. Declarations are blocked until they are paid.
    </Alert>
  );
}
