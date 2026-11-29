import { Button } from "@/registry/ui/button";
import { Confirmation } from "@/registry/ui/confirmation";
import { Link } from "@/registry/ui/link";

export function InjuryReported() {
  return (
    <Confirmation
      titleAs="h2"
      title="Workplace injury reported"
      description="We have the report for Nshimiyimana Eric. An inspector contacts you within 3 working days."
      reference="OH-2026-00219"
      nextSteps={["Keep the medical receipts: the employee can claim them back.", "Answer the inspector's call to arrange a visit."]}
      actions={
        <Button asChild>
          <a href="#reports">Go to injury reports</a>
        </Button>
      }
    >
      Questions? Call 4044, free of charge, or <Link href="#help">read about occupational hazards</Link>.
    </Confirmation>
  );
}
