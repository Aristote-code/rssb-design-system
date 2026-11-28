import { NoContributionsIllustration } from "@/registry/illustrations";
import { Card } from "@/registry/ui/card";
import { Chart } from "@/registry/ui/chart";
import { EmptyState } from "@/registry/ui/empty-state";

export function NoContributionsYet() {
  return (
    <Card padding="md">
      <Chart
        state="empty"
        title="Your contributions, 2026"
        summary="No contributions have been declared for you this year."
        categoryLabel="Month"
        series={[{ key: "amount", label: "Contributions" }]}
        data={[]}
        empty={
          <EmptyState
            size="sm"
            titleAs="h3"
            media={<NoContributionsIllustration />}
            title="No contributions yet"
            description="Your employer declares you each month. Contributions show here from the first declaration."
          />
        }
      />
    </Card>
  );
}
