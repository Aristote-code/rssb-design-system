import { Card } from "@/registry/ui/card";
import { Badge } from "@/registry/ui/badge";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { Link } from "@/registry/ui/link";

export function ClaimSummary() {
  return (
    <Card>
      <DescriptionList columns={2} aria-label="Claim summary">
        <DescriptionItem label="Status">
          <Badge variant="warning" showIcon>
            Changes requested
          </Badge>
        </DescriptionItem>
        <DescriptionItem label="Health facility">
          <Link href="#chuk">CHUK</Link>
        </DescriptionItem>
        <DescriptionItem label="Invoice">
          <Link href="#invoice.pdf" variant="standalone" size="sm">
            Invoice INV-4471.pdf
          </Link>
        </DescriptionItem>
        <DescriptionItem label="Amount claimed" amount={46500} />
      </DescriptionList>
    </Card>
  );
}
