import { Button } from "@/registry/ui/button";
import { FeaturedIcon } from "@/registry/ui/featured-icon";

/* After a claim is sent: a centred notice with a success ring icon. */
export function ClaimSent() {
  return (
    <div className="flex flex-col items-center gap-16 text-center">
      <FeaturedIcon icon="tick-circle" variant="ring" tone="success" size="xl" />
      <div className="flex flex-col gap-4">
        <h3 className="m-0 text-highlight-medium text-primary">Claim sent</h3>
        <p className="m-0 text-caption-regular text-secondary">CLM-2026-0142 is with a claims officer. We will send you an SMS when it is reviewed.</p>
      </div>
      <Button variant="outline">View claim</Button>
    </div>
  );
}
