import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function CaseFacts() {
  return (
    <DescriptionList layout="horizontal" aria-label="Case facts">
      <DescriptionItem label="Case ID">OH260600010</DescriptionItem>
      <DescriptionItem label="Incident type">Automobile accident</DescriptionItem>
      <DescriptionItem label="Incident date" date="2026-06-20" />
      <DescriptionItem label="Employer">Umucyo Builders Ltd</DescriptionItem>
    </DescriptionList>
  );
}
