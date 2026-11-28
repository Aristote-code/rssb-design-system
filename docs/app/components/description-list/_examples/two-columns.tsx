import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function PensionDetails() {
  return (
    <DescriptionList columns={2} aria-label="Pension details">
      <DescriptionItem label="Contributed for">26 years 7 months</DescriptionItem>
      <DescriptionItem label="Pension type requested">Old-age pension</DescriptionItem>
      <DescriptionItem label="Eligible for">Monthly payment</DescriptionItem>
      <DescriptionItem label="Pension before deductions" amount={394654} />
      <DescriptionItem label="Effective date" date="2024-10-01" />
      <DescriptionItem label="Deductions" />
    </DescriptionList>
  );
}
