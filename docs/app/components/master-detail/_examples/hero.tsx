"use client";

import * as React from "react";
import { NoClaimsIllustration } from "@/registry/illustrations";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { EmptyState } from "@/registry/ui/empty-state";
import { MasterDetail, MasterDetailItem, MasterDetailList } from "@/registry/ui/master-detail";

type Claim = { id: string; member: string; facility: string; type: string; amount: number; received: string; status: "In review" | "New" | "Approved" };
const claims: Claim[] = [
  { id: "CLM-2026-0142", member: "Uwase Diane", facility: "King Faisal Hospital", type: "Hospital stay", amount: 86500, received: "2026-11-26", status: "In review" },
  { id: "CLM-2026-0141", member: "Habimana Jean", facility: "CHUK", type: "Occupational injury", amount: 412000, received: "2026-11-25", status: "New" },
  { id: "CLM-2026-0139", member: "Mukamana Alice", facility: "Kibagabaga Hospital", type: "Consultation", amount: 12800, received: "2026-11-24", status: "New" },
  { id: "CLM-2026-0136", member: "Nkurunziza Eric", facility: "Polyclinique du Plateau", type: "Medicines", amount: 34250, received: "2026-11-22", status: "Approved" },
];
const tone = { "In review": "warning", New: "primary", Approved: "success" } as const;
const rwf = (n: number) => `${n.toLocaleString("en-GB")} RWF`;

/* Claims officer: work through the queue. Arrow keys move between claims; below 1024 a claim opens in a drawer. */
export function ClaimsQueue() {
  const [value, setValue] = React.useState<string | null>("CLM-2026-0142");
  const claim = claims.find((c) => c.id === value);
  return (
    <MasterDetail
      value={value}
      onValueChange={setValue}
      list={
        <MasterDetailList aria-label="Claims to review">
          {claims.map((c) => (
            <MasterDetailItem
              key={c.id}
              value={c.id}
              title={c.member}
              description={`${c.type}, ${c.facility}`}
              meta={rwf(c.amount)}
              badge={<Badge variant={tone[c.status]}>{c.status}</Badge>}
            />
          ))}
        </MasterDetailList>
      }
      detailTitle={claim ? `Claim ${claim.id}` : undefined}
      detailDescription={claim ? `${claim.member}, received ${new Date(claim.received).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}` : undefined}
      detail={
        claim && (
          <DescriptionList columns={2} aria-label="Claim details">
            <DescriptionItem label="Facility">{claim.facility}</DescriptionItem>
            <DescriptionItem label="Claim type">{claim.type}</DescriptionItem>
            <DescriptionItem label="Amount" amount={claim.amount} />
            <DescriptionItem label="Received" date={claim.received} />
            <DescriptionItem label="Status">
              <Badge variant={tone[claim.status]} showIcon>
                {claim.status}
              </Badge>
            </DescriptionItem>
          </DescriptionList>
        )
      }
      detailActions={
        claim && claim.status !== "Approved" ? (
          <>
            <Button variant="outline">Reject</Button>
            <Button leadingIcon="tick-circle">Approve claim</Button>
          </>
        ) : undefined
      }
      empty={<EmptyState size="sm" media={<NoClaimsIllustration />} title="Select a claim" description="Choose a claim from the list to see its details." />}
    />
  );
}
