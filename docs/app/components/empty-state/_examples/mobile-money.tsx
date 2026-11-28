import { NoBankAccountIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

export function MobileMoneySettings() {
  return (
    <section aria-labelledby="mobile-money-title" className="grid">
      <div className="grid gap-4 border-b border-default pb-16">
        <h2 id="mobile-money-title" className="text-feature-bold text-primary">
          Mobile money numbers
        </h2>
        <p className="text-content-regular text-secondary">Where RSSB can send refunds and benefit payments.</p>
      </div>
      <EmptyState media={<NoBankAccountIllustration />}
        size="sm"
        titleAs="h3"
        icon="wallet-add"
        title="No mobile money number added"
        description="Add an MTN MoMo or Airtel Money number in your name."
        actions={
          <Button variant="secondary" leadingIcon="add">
            Add number
          </Button>
        }
      />
    </section>
  );
}
