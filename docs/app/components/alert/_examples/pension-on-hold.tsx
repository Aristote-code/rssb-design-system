import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";

export function PensionOnHold() {
  return (
    <Alert
      variant="warning"
      title="Proof of life needed by 31 January"
      actions={
        <>
          <Button variant="link" size="sm">
            Book a visit
          </Button>
          <Button variant="link" size="sm">
            How it works
          </Button>
        </>
      }
    >
      Pension payments pause from February until we receive it.
    </Alert>
  );
}
