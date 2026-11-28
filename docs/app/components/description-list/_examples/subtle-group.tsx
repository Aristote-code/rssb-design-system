import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function BeneficiaryCard() {
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle as="h2">Mugisha Brian</CardTitle>
      </CardHeader>
      <Card variant="subtle" padding="md">
        <DescriptionList columns={3} aria-label="Payment details of Mugisha Brian">
          <DescriptionItem label="National ID" copyable>
            1195580023450022
          </DescriptionItem>
          <DescriptionItem label="Phone number">0788 234 310 (guardian)</DescriptionItem>
          <DescriptionItem label="Bank">Bank of Kigali</DescriptionItem>
          <DescriptionItem label="Account number" copyable>
            401240023545
          </DescriptionItem>
          <DescriptionItem label="Account name">Uwimana Claudine</DescriptionItem>
          <DescriptionItem label="Monthly share" amount={104226} />
        </DescriptionList>
      </Card>
    </Card>
  );
}
