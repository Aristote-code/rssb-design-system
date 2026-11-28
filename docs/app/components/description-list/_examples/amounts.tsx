import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function SalaryBreakdown() {
  return (
    <DescriptionList layout="inline" aria-label="Monthly salary before the accident">
      <DescriptionItem label="March 2026" amount={555816} />
      <DescriptionItem label="February 2026" amount={972894} />
      <DescriptionItem label="January 2026" amount={555816} />
      <DescriptionItem label="Average" amount={694842} />
    </DescriptionList>
  );
}
