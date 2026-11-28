import { FeaturedIcon } from "@/registry/ui/featured-icon";

export function RingTones() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-24">
      <FeaturedIcon icon="tick-circle" variant="ring" tone="primary" />
      <FeaturedIcon icon="tick-circle" variant="ring" tone="success" />
      <FeaturedIcon icon="timer" variant="ring" tone="warning" />
      <FeaturedIcon icon="trash" variant="ring" tone="error" />
      <FeaturedIcon icon="document" variant="ring" tone="neutral" />
    </div>
  );
}
