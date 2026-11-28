import { AvatarGroup } from "@/registry/ui/avatar-group";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function EmployerAccount() {
  return (
    <DescriptionList layout="inline">
      <DescriptionItem label="Employer">Umucyo Builders Ltd</DescriptionItem>
      <DescriptionItem label="Employer number">EMP-0045821</DescriptionItem>
      <DescriptionItem label="Signatories">
        <AvatarGroup
          size="sm"
          label="Signatories"
          people={[{ name: "Mukamana Claudine" }, { name: "Nkurunziza Samuel" }, { name: "Uwera Josiane" }]}
        />
      </DescriptionItem>
    </DescriptionList>
  );
}
