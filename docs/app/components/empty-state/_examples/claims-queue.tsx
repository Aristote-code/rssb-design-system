import { NoClaimsIllustration } from "@/registry/illustrations";
import { EmptyState } from "@/registry/ui/empty-state";

export function ClaimsQueue() {
  return (
    <section aria-labelledby="claims-queue-title" className="grid gap-16">
      <h2 id="claims-queue-title" className="border-b border-default pb-16 text-heading-4 text-primary">
        Claims to review
      </h2>
      <EmptyState media={<NoClaimsIllustration />}
        titleAs="h3"
        icon="clipboard-text"
        title="No claims to review"
        description="Claims from health facilities in your district appear here as they arrive."
      />
    </section>
  );
}
