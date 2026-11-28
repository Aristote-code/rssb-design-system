import { Button } from "@/registry/ui/button";
import { StatCard } from "@/registry/ui/stat-card";

export function ReviewBanner() {
  return (
    <StatCard
      variant="banner"
      icon="document-text"
      label="Pension applications to review"
      value="128"
      description="12 have waited more than 30 days"
      action={<Button variant="primary">Start reviewing</Button>}
    />
  );
}
