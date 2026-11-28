import { Chart } from "@/registry/ui/chart";

const MONTHS = [
  ["Jan", 31.4], ["Feb", 30.9], ["Mar", 32.6], ["Apr", 33.1], ["May", 32.8], ["Jun", 34.5],
  ["Jul", 35.2], ["Aug", 34.9], ["Sep", 35.8], ["Oct", 36.4], ["Nov", 36.1], ["Dec", 37.1],
] as const;

export function MonthlyContributions() {
  return (
    <Chart
      title="Monthly contributions, 2026"
      summary="Contributions rose 18% over the year, from RWF 31.4B in January to RWF 37.1B in December."
      categoryLabel="Month"
      unit="RWF"
      valueFormat="compact"
      series={[{ key: "amount", label: "Contributions" }]}
      data={MONTHS.map(([label, b]) => ({ label, values: { amount: b * 1_000_000_000 } }))}
    />
  );
}
