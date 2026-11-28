import { Badge } from "@/registry/ui/badge";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function MemberDetails() {
  return (
    <DescriptionList columns={2} aria-label="Member details">
      <DescriptionItem label="Full name">Kamikazi Eliane</DescriptionItem>
      <DescriptionItem label="RSSB number" copyable>
        10467015E
      </DescriptionItem>
      <DescriptionItem label="Date of birth" date="1958-03-14" />
      <DescriptionItem label="Pension status">
        <Badge variant="success" showIcon>
          Paid monthly
        </Badge>
      </DescriptionItem>
      <DescriptionItem label="Monthly pension" amount={394654} />
      <DescriptionItem label="Effective date" date="2024-10-01" />
    </DescriptionList>
  );
}
