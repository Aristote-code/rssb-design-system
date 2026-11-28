import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";

export function OverdueWithActions() {
  return (
    <Alert
      variant="error"
      title="October contribution overdue"
      actions={
        <>
          <Button variant="link" size="sm">
            Pay 45,000 RWF
          </Button>
          <Button variant="link" size="sm">
            View statement
          </Button>
        </>
      }
    >
      It was due on 15 November. A penalty of 1.5% is added each month.
    </Alert>
  );
}
