import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function PersonalDetailsCard() {
  return (
    <Card as="section">
      <CardHeader
        action={
          <Button variant="tertiary" size="sm" aria-label="Edit personal details">
            Edit
          </Button>
        }
      >
        <CardTitle as="h2">Personal details</CardTitle>
      </CardHeader>
      <DescriptionList columns={2} className="mt-8">
        <DescriptionItem label="National ID" copyable copyValue="1195580023450022">
          1 1955 8 0023450 0 22
        </DescriptionItem>
        <DescriptionItem label="Date of birth" date="1955-08-02" />
        <DescriptionItem label="Gender">Female</DescriptionItem>
        <DescriptionItem label="District">Gasabo</DescriptionItem>
      </DescriptionList>
    </Card>
  );
}
