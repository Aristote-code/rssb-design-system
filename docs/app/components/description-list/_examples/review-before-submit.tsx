import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function ReviewApplication() {
  return (
    <div className="flex flex-col gap-16">
      <Card as="section">
        <CardHeader action={<Button variant="tertiary" size="sm" aria-label="Change applicant details">Change</Button>}>
          <CardTitle as="h2">Applicant</CardTitle>
        </CardHeader>
        <DescriptionList layout="inline" className="mt-8">
          <DescriptionItem label="Full name">Josette Mukamwiza</DescriptionItem>
          <DescriptionItem label="Relationship to the member">Spouse</DescriptionItem>
          <DescriptionItem label="Phone number">0788 120 455</DescriptionItem>
        </DescriptionList>
      </Card>
      <Card as="section">
        <CardHeader action={<Button variant="tertiary" size="sm" aria-label="Change payment account">Change</Button>}>
          <CardTitle as="h2">Payment account</CardTitle>
        </CardHeader>
        <DescriptionList layout="inline" className="mt-8">
          <DescriptionItem label="Bank">I&M Bank Rwanda</DescriptionItem>
          <DescriptionItem label="Account number">2001 0045 7781</DescriptionItem>
          <DescriptionItem label="Share of the pension">28.5%</DescriptionItem>
        </DescriptionList>
      </Card>
    </div>
  );
}
