import { Button } from "@/registry/ui/button";
import { Confirmation } from "@/registry/ui/confirmation";

export function ClaimSent() {
  return (
    <Confirmation
      titleAs="h2"
      title="Claim sent"
      description="We have your medical refund claim. We will reply by SMS within 10 working days."
      reference="CLM-2026-0142"
      nextSteps={[
        "A claims officer checks your invoice and treatment sheet.",
        "If we need anything else, we send you an SMS and show it on your claim.",
        "Once approved, we pay the refund into your bank account within 5 days.",
      ]}
      actions={
        <>
          <Button variant="outline" leadingIcon="document-download">Download receipt</Button>
          <Button asChild>
            <a href="#claims">Go to my claims</a>
          </Button>
        </>
      }
    />
  );
}
