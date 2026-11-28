import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";

export function BankAccounts() {
  return (
    <ListRowCardGroup aria-label="Bank accounts">
      <ListRowCard
        icon="bank"
        title="Bank of Kigali"
        description="Account ending 4821 · Uwase Mutoni"
        badge={<Badge variant="success">Default</Badge>}
        action={
          <Button variant="tertiary" size="sm" aria-label="Edit Bank of Kigali">
            Edit
          </Button>
        }
      />
      <ListRowCard
        icon="wallet-money"
        title="MTN Mobile Money"
        description="078 123 4567 · Uwase Mutoni"
        action={
          <Button variant="tertiary" size="sm" aria-label="Edit MTN Mobile Money">
            Edit
          </Button>
        }
      />
    </ListRowCardGroup>
  );
}
