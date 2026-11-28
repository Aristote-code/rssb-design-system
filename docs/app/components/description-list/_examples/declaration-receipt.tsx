import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function DeclarationReceipt() {
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle as="h2">Payment received</CardTitle>
      </CardHeader>
      <DescriptionList layout="inline" className="mt-8">
        <DescriptionItem label="Reference" copyable>
          PAY-2026-11-102938
        </DescriptionItem>
        <DescriptionItem label="Employer">Umucyo Builders Ltd</DescriptionItem>
        <DescriptionItem label="Period">November 2026</DescriptionItem>
        <DescriptionItem label="Paid with">MTN Mobile Money</DescriptionItem>
        <DescriptionItem label="Paid on" date="2026-12-09" />
        <DescriptionItem label="Amount" amount={2329600} />
      </DescriptionList>
    </Card>
  );
}
