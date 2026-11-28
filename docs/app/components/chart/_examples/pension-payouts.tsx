import { Chart } from "@/registry/ui/chart";

const PAYOUTS = [
  ["Jan", 9.8], ["Feb", 9.9], ["Mar", 10.1], ["Apr", 10.2], ["May", 10.4], ["Jun", 10.5],
  ["Jul", 10.9], ["Aug", 11.0], ["Sep", 11.2], ["Oct", 11.3], ["Nov", 11.5], ["Dec", 11.8],
] as const;

export function PensionPayouts() {
  return (
    <Chart
      variant="line"
      area
      title="Pension payouts, 2026"
      summary="Monthly payouts grew steadily, from RWF 9.8B in January to RWF 11.8B in December."
      categoryLabel="Month"
      unit="RWF"
      valueFormat="compact"
      series={[{ key: "paid", label: "Pensions paid" }]}
      data={PAYOUTS.map(([label, b]) => ({ label, values: { paid: b * 1_000_000_000 } }))}
    />
  );
}
