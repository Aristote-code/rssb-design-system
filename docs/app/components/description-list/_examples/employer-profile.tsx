import { Card } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function EmployerProfile() {
  return (
    <Card>
      <DescriptionList columns={2} aria-label="Employer profile">
        <DescriptionItem label="Employer number" copyable>
          102938
        </DescriptionItem>
        <DescriptionItem label="TIN" copyable>
          103456789
        </DescriptionItem>
        <DescriptionItem label="Registered on" date="2011-04-18" />
        <DescriptionItem label="Sector">Construction</DescriptionItem>
        <DescriptionItem label="Address">KK 15 Rd, Kicukiro, Kigali</DescriptionItem>
        <DescriptionItem label="Website" />
      </DescriptionList>
    </Card>
  );
}
