import { Card } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function NextOfKin() {
  return (
    <Card>
      <DescriptionList columns={2} aria-label="Next of kin">
        <DescriptionItem label="Name">Mugisha Brian</DescriptionItem>
        <DescriptionItem label="Relationship">Son</DescriptionItem>
        <DescriptionItem label="Phone number" />
        <DescriptionItem label="Email" />
      </DescriptionList>
    </Card>
  );
}
