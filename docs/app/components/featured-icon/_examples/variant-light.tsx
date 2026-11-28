import { FeaturedIcon } from "@/registry/ui/featured-icon";

export function LightTones() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-24">
      <FeaturedIcon icon="wallet-money" tone="primary" />
      <FeaturedIcon icon="tick-circle" tone="success" />
      <FeaturedIcon icon="timer" tone="warning" />
      <FeaturedIcon icon="trash" tone="error" />
      <FeaturedIcon icon="document" tone="neutral" />
    </div>
  );
}
