import { Button } from "@/registry/ui/button";
import { Confirmation } from "@/registry/ui/confirmation";

export function DeclarationSubmitted() {
  return (
    <Confirmation
      titleAs="h2"
      title="November declaration submitted"
      description="Umucyo Builders Ltd declared 40 employees and RWF 4,812,000 in contributions."
      reference="DCL-2026-11-00418"
      nextSteps={["Pay RWF 4,812,000 by 15 December 2026 to avoid a penalty.", "We send the receipt to finance@umucyo.rw once the payment clears."]}
      actions={
        <Button asChild>
          <a href="#pay">Pay contributions</a>
        </Button>
      }
    />
  );
}
