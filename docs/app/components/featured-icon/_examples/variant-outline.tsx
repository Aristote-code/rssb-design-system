import { FeaturedIcon } from "@/registry/ui/featured-icon";

export function OutlineTones() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-24">
      <FeaturedIcon icon="document-text" variant="outline" tone="primary" />
      <FeaturedIcon icon="tick-circle" variant="outline" tone="success" />
      <FeaturedIcon icon="timer" variant="outline" tone="warning" />
      <FeaturedIcon icon="trash" variant="outline" tone="error" />
      <FeaturedIcon icon="document" variant="outline" tone="neutral" />
    </div>
  );
}
