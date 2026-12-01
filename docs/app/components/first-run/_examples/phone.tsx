"use client";

import { NoClaimsIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { PageHeader } from "@/registry/ui/page-header";

/* L8 for a member on a phone: no claims yet. The drawing gives way to the icon holder below 640;
   the one Button takes the full width. */
export function NoClaimsYet() {
  return (
    <>
      <PageHeader title="Claims" hideTitle />
      <EmptyState
        titleAs="h2"
        icon="receipt-text"
        media={<NoClaimsIllustration />}
        title="No claims yet"
        description="When you claim a medical refund or maternity leave, you can follow it here."
        actions={<Button leadingIcon="add">Make a claim</Button>}
      />
    </>
  );
}
