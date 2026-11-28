import { Card } from "@/registry/ui/card";
import { Chart } from "@/registry/ui/chart";

export function ContributionsDashboardCard() {
  return (
    <Card padding="md">
      <Chart
        title="Contributions by scheme, 2026"
        summary="Pension and medical contributions both rose every quarter; pension is about two thirds of the total."
        categoryLabel="Quarter"
        unit="RWF"
        valueFormat="compact"
        stacked
        series={[
          { key: "pension", label: "Pension" },
          { key: "medical", label: "Medical" },
          { key: "maternity", label: "Maternity" },
        ]}
        data={[
          { label: "Q1", values: { pension: 63.1e9, medical: 26.4e9, maternity: 5.4e9 } },
          { label: "Q2", values: { pension: 66.8e9, medical: 27.9e9, maternity: 5.7e9 } },
          { label: "Q3", values: { pension: 70.4e9, medical: 29.6e9, maternity: 5.9e9 } },
          { label: "Q4", values: { pension: 72.8e9, medical: 30.7e9, maternity: 6.1e9 } },
        ]}
      />
    </Card>
  );
}
