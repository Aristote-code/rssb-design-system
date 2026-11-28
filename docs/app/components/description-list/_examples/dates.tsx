import { Card } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function ClaimDates() {
  return (
    <Card>
      <DescriptionList columns={3} aria-label="Claim dates">
        <DescriptionItem label="Treatment date" date="2026-10-28" />
        <DescriptionItem label="Submitted on" date="2026-11-03" />
        <DescriptionItem label="Paid on" />
      </DescriptionList>
    </Card>
  );
}
