import { NoBankAccountIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { EmptyState } from "@/registry/ui/empty-state";

export function BankAccountsPanel() {
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle as="h2">Bank accounts</CardTitle>
      </CardHeader>
      <EmptyState media={<NoBankAccountIllustration />}
        size="sm"
        titleAs="h3"
        icon="card"
        title="No bank account added"
        description="Add the account in your name where RSSB pays your pension."
        actions={
          <Button variant="secondary" leadingIcon="card-add">
            Add bank account
          </Button>
        }
      />
    </Card>
  );
}
