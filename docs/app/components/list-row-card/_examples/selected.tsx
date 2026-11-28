import { Badge } from "@/registry/ui/badge";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";

export function Selected() {
  return (
    <ListRowCardGroup aria-label="Payout account">
      <ListRowCard icon="bank" title="Bank of Kigali" description="Account ending 4821" selected badge={<Badge variant="success">Default</Badge>} />
      <ListRowCard icon="wallet-money" title="MTN Mobile Money" description="078 123 4567" />
    </ListRowCardGroup>
  );
}
