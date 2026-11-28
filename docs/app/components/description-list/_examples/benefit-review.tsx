import { Badge } from "@/registry/ui/badge";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function BenefitReview() {
  return (
    <div className="flex flex-col gap-24">
      <DescriptionList layout="horizontal" aria-label="Case">
        <DescriptionItem label="Case ID" copyable>
          OH260600010
        </DescriptionItem>
        <DescriptionItem label="Benefit">Survivor's benefit</DescriptionItem>
        <DescriptionItem label="Status">
          <Badge variant="primary" showIcon>
            In review
          </Badge>
        </DescriptionItem>
      </DescriptionList>
      <Card as="section">
        <CardHeader>
          <CardTitle as="h2">Benefit details</CardTitle>
        </CardHeader>
        <DescriptionList columns={3} className="mt-8">
          <DescriptionItem label="Selected benefit type">Survivor's benefit</DescriptionItem>
          <DescriptionItem label="Date of death" date="2026-06-20" />
          <DescriptionItem label="Place of incident">At the scene</DescriptionItem>
          <DescriptionItem label="Existing daily allowance">None</DescriptionItem>
          <DescriptionItem label="Benefit requested on" date="2026-10-01" />
          <DescriptionItem label="Effective date">21 Jun 2026 (the day after death)</DescriptionItem>
        </DescriptionList>
      </Card>
    </div>
  );
}
