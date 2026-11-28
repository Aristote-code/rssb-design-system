import { NoPaymentsDueIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { EmptyState } from "@/registry/ui/empty-state";

export function PaymentsDue() {
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle as="h2">Payments due</CardTitle>
      </CardHeader>
      <EmptyState media={<NoPaymentsDueIllustration />}
        size="sm"
        titleAs="h3"
        icon="empty-wallet"
        title="No payments due"
        description="You paid your March 2025 contributions, RWF 1,245,600, on 10 April. April's are due by 15 May."
        actions={
          <Button asChild variant="tertiary" trailingIcon="arrow-right">
            <a href="#payment-history">See payment history</a>
          </Button>
        }
      />
    </Card>
  );
}
