import { Card } from "@/registry/ui/card";
import { Chart } from "@/registry/ui/chart";

export function ChartLoading() {
  return (
    <div className="grid gap-16 sm:grid-cols-2">
      <Card padding="md">
        <Chart state="loading" title="Monthly contributions, 2026" summary="Loading this year's contributions." categoryLabel="Month" series={[]} data={[]} />
      </Card>
      <Card padding="md">
        <Chart state="loading" variant="donut" size="sm" title="Medical claims by status" summary="Loading claims by status." categoryLabel="Status" series={[]} data={[]} />
      </Card>
    </div>
  );
}
