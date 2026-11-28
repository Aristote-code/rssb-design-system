import { Card } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function BenefitDetails() {
  return (
    <Card>
      <DescriptionList columns={4} aria-label="Benefit details">
        <DescriptionItem label="Benefit type">Survivor's benefit</DescriptionItem>
        <DescriptionItem label="Date of death" date="2026-06-20" />
        <DescriptionItem label="Place of incident">At the scene</DescriptionItem>
        <DescriptionItem label="Daily allowance">None</DescriptionItem>
        <DescriptionItem label="Requested on" date="2026-10-01" />
        <DescriptionItem label="Effective date" date="2026-06-21" />
        <DescriptionItem label="Average monthly salary" amount={694842} />
        <DescriptionItem label="Share">15%</DescriptionItem>
      </DescriptionList>
    </Card>
  );
}
