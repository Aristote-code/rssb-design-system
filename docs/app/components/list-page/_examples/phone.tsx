"use client";

import { Badge, badgeStatusVariants } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";
import { PageHeader } from "@/registry/ui/page-header";

/* L2 for a member on a phone: a short list a person manages is ListRowCards (a link each, the
   status as a Badge with its dot), not a Table. Up to about ten rows, so no pages. */
export function MyClaims() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader titleAs="h2" title="Claims" description="Your medical, maternity and pension claims." actions={<Button leadingIcon="add">Make a claim</Button>} />
      <ListRowCardGroup aria-label="Your claims">
        <ListRowCard
          href="#claim-0142"
          icon="receipt-text"
          title="Maternity leave"
          description="CLM-2026-0142 · Sent 12 Nov 2026"
          badge={<Badge variant={badgeStatusVariants["changes-requested"]} showDot>Changes requested</Badge>}
        />
        <ListRowCard href="#claim-0131" icon="receipt-text" title="Medical refund" description="CLM-2026-0131 · Sent 2 Nov 2026" badge={<Badge variant={badgeStatusVariants["in-review"]} showDot>In review</Badge>} />
        <ListRowCard href="#claim-0117" icon="receipt-text" title="Medical refund" description="CLM-2026-0117 · Sent 3 Oct 2026" badge={<Badge variant={badgeStatusVariants.paid} showDot>Paid</Badge>} />
      </ListRowCardGroup>
    </div>
  );
}
