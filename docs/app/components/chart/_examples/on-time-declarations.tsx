import { Chart } from "@/registry/ui/chart";

const ON_TIME = [
  ["Jan", 91.4], ["Feb", 92.8], ["Mar", 90.6], ["Apr", 93.1], ["May", 94.0], ["Jun", 92.2],
  ["Jul", 94.7], ["Aug", 95.3], ["Sep", 93.8], ["Oct", 95.9], ["Nov", 96.4], ["Dec", 96.1],
] as const;

export function OnTimeDeclarations() {
  return (
    <Chart
      variant="line"
      yMin={80}
      title="Declarations filed on time, 2026"
      summary="The share of employers declaring on time rose from 91% in January to 96% in December."
      categoryLabel="Month"
      valueFormat="percent"
      series={[{ key: "rate", label: "On time" }]}
      data={ON_TIME.map(([label, rate]) => ({ label, values: { rate } }))}
    />
  );
}
