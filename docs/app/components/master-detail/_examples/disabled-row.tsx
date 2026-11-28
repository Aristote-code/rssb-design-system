"use client";

import { Badge } from "@/registry/ui/badge";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { MasterDetail, MasterDetailItem, MasterDetailList } from "@/registry/ui/master-detail";

/* A claim another officer has open: disabled, skipped by the arrow keys. */
export function DisabledRow() {
  return (
    <MasterDetail
      defaultValue="a"
      list={
        <MasterDetailList aria-label="Claims to review">
          <MasterDetailItem value="a" title="Uwase Diane" description="Hospital stay, King Faisal Hospital" meta="86,500 RWF" />
          <MasterDetailItem value="b" title="Habimana Jean" description="Open by Niyonzima Patrick" meta="412,000 RWF" disabled />
          <MasterDetailItem value="c" title="Mukamana Alice" description="Consultation, Kibagabaga Hospital" meta="12,800 RWF" />
        </MasterDetailList>
      }
      detailTitle="Claim CLM-2026-0138"
      detail={
        <DescriptionList aria-label="Claim details">
          <DescriptionItem label="Facility">King Faisal Hospital</DescriptionItem>
          <DescriptionItem label="Amount" amount={86500} />
          <DescriptionItem label="Status">
            <Badge variant="warning">In review</Badge>
          </DescriptionItem>
        </DescriptionList>
      }
    />
  );
}
