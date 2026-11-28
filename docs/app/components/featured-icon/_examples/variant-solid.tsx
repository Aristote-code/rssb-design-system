import { FeaturedIcon } from "@/registry/ui/featured-icon";

export function SolidTones() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-24">
      <FeaturedIcon icon="shield-tick" variant="solid" tone="primary" />
      <FeaturedIcon icon="tick-circle" variant="solid" tone="success" />
      <FeaturedIcon icon="timer" variant="solid" tone="warning" />
      <FeaturedIcon icon="trash" variant="solid" tone="error" />
      <FeaturedIcon icon="document" variant="solid" tone="neutral" />
    </div>
  );
}
