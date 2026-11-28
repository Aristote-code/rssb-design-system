import { NoStatementsIllustration } from "@/registry/illustrations";
import { EmptyState } from "@/registry/ui/empty-state";

export function RecentPayments() {
  return (
    <section aria-labelledby="recent-payments-title" className="grid gap-16">
      <h2 id="recent-payments-title" className="border-b border-default pb-16 text-heading-4 text-primary">
        Recent payments
      </h2>
      <EmptyState media={<NoStatementsIllustration />}
        titleAs="h3"
        icon="card"
        title="No payments in the last 30 days"
        description="Payments your employer makes for you appear here within two working days."
      />
    </section>
  );
}
