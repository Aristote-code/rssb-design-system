import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";

export function ClaimConfirmation() {
  return (
    <section className="grid gap-16">
      <h3 className="text-heading-4 text-primary">Maternity leave claim</h3>
      <Alert
        variant="success"
        title="Claim submitted"
        actions={
          <Button variant="link" size="sm">
            Track this claim
          </Button>
        }
      >
        Reference CLM-2026-0142. We sent a copy to mukamana@example.rw and will reply within 10 working days.
      </Alert>
    </section>
  );
}
