"use client";

import { NoClaimsIllustration } from "@/registry/illustrations";
import { EmptyState } from "@/registry/ui/empty-state";
import { MasterDetail } from "@/registry/ui/master-detail";

/* An empty queue: an EmptyState in place of the list. */
export function EmptyQueue() {
  return (
    <MasterDetail
      list={<EmptyState size="sm" media={<NoClaimsIllustration />} title="No claims to review" description="Claims from health facilities in your district appear here as they arrive." />}
      empty={<EmptyState size="sm" icon="clipboard-text" title="Nothing to show" description="Details of a claim show here." />}
    />
  );
}
