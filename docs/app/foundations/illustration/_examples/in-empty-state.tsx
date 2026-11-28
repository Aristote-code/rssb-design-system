import { NoClaimsIllustration } from "@/registry/illustrations/no-claims";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

export function ClaimsFirstVisit() {
  return (
    <EmptyState
      icon="receipt-text"
      media={<NoClaimsIllustration />}
      title="No claims yet"
      description="When you claim a medical or pension benefit, it appears here with its status."
      actions={<Button leadingIcon="add">Start a claim</Button>}
    />
  );
}
