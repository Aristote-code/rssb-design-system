import { FeaturedIcon } from "@/registry/ui/featured-icon";

export function FeaturedIconStyles() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-24">
      <FeaturedIcon icon="receipt-text" />
      <FeaturedIcon icon="receipt-text" variant="ring" />
      <FeaturedIcon icon="receipt-text" variant="solid" />
      <FeaturedIcon icon="receipt-text" variant="outline" />
    </div>
  );
}
