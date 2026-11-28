import { FeaturedIcon } from "@/registry/ui/featured-icon";

export function RingSizes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-24">
      <FeaturedIcon icon="receipt-text" variant="ring" size="sm" />
      <FeaturedIcon icon="receipt-text" variant="ring" size="md" />
      <FeaturedIcon icon="receipt-text" variant="ring" size="lg" />
      <FeaturedIcon icon="receipt-text" variant="ring" size="xl" />
    </div>
  );
}
