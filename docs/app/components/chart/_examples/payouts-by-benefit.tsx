import { Chart } from "@/registry/ui/chart";

export function PayoutsByBenefit() {
  return (
    <Chart
      variant="line"
      title="Payouts by benefit"
      summary="Old-age pensions are most of every month's payouts; survivor's benefits grew fastest, up 31% since January."
      categoryLabel="Month"
      unit="RWF"
      valueFormat="compact"
      series={[
        { key: "oldAge", label: "Old-age pension" },
        { key: "survivor", label: "Survivor's benefit" },
        { key: "invalidity", label: "Invalidity" },
      ]}
      data={[
        { label: "Jul", values: { oldAge: 7.1e9, survivor: 2.2e9, invalidity: 1.0e9 } },
        { label: "Aug", values: { oldAge: 7.2e9, survivor: 2.4e9, invalidity: 1.0e9 } },
        { label: "Sep", values: { oldAge: 7.3e9, survivor: 2.5e9, invalidity: 1.1e9 } },
        { label: "Oct", values: { oldAge: 7.3e9, survivor: 2.7e9, invalidity: 1.1e9 } },
        { label: "Nov", values: { oldAge: 7.4e9, survivor: 2.8e9, invalidity: 1.1e9 } },
        { label: "Dec", values: { oldAge: 7.6e9, survivor: 2.9e9, invalidity: 1.2e9 } },
      ]}
    />
  );
}
