"use client";

import { Badge } from "@/registry/ui/badge";
import { EmptyState } from "@/registry/ui/empty-state";
import { MasterDetail, MasterDetailItem, MasterDetailList } from "@/registry/ui/master-detail";

/* Nothing selected yet: the detail pane says what to do. */
export function NothingSelected() {
  return (
    <MasterDetail
      list={
        <MasterDetailList aria-label="Declarations">
          <MasterDetailItem value="nov" title="November 2026" description="24 employees" meta="2,184,000 RWF" badge={<Badge variant="warning">Due 15 Dec</Badge>} />
          <MasterDetailItem value="oct" title="October 2026" description="24 employees" meta="2,160,000 RWF" badge={<Badge variant="success">Paid</Badge>} />
          <MasterDetailItem value="sep" title="September 2026" description="23 employees" meta="2,097,500 RWF" badge={<Badge variant="success">Paid</Badge>} />
        </MasterDetailList>
      }
      empty={<EmptyState size="sm" icon="receipt-text" title="Select a declaration" description="Its employees, amounts and payment show here." />}
    />
  );
}
