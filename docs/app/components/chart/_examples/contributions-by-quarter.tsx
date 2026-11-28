import { Chart } from "@/registry/ui/chart";

export function ContributionsByQuarter() {
  return (
    <Chart
      title="Contributions by quarter"
      summary="Every quarter of 2026 is above the same quarter of 2025; the fourth quarter is up 14%."
      categoryLabel="Quarter"
      unit="RWF"
      valueFormat="compact"
      series={[
        { key: "y2025", label: "2025" },
        { key: "y2026", label: "2026" },
      ]}
      data={[
        { label: "Q1", values: { y2025: 86.2e9, y2026: 94.9e9 } },
        { label: "Q2", values: { y2025: 89.7e9, y2026: 100.4e9 } },
        { label: "Q3", values: { y2025: 93.1e9, y2026: 105.9e9 } },
        { label: "Q4", values: { y2025: 95.4e9, y2026: 109.6e9 } },
      ]}
    />
  );
}
