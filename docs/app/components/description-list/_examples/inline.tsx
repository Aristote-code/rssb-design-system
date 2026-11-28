import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function PaymentSummary() {
  return (
    <DescriptionList layout="inline" aria-label="Payment summary">
      <DescriptionItem label="Declaration">November 2026</DescriptionItem>
      <DescriptionItem label="Employees declared">48</DescriptionItem>
      <DescriptionItem label="Pension contributions" amount={2184000} />
      <DescriptionItem label="Occupational hazards" amount={145600} />
      <DescriptionItem label="Due by" date="2026-12-15" />
    </DescriptionList>
  );
}
