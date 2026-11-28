import { Chart } from "@/registry/ui/chart";

export function ContributionsTable() {
  return (
    <Chart
      defaultView="table"
      stacked
      title="Contributions by scheme, second half of 2026"
      summary="Pension is about two thirds of every month's contributions."
      categoryLabel="Month"
      unit="RWF"
      valueFormat="compact"
      series={[
        { key: "pension", label: "Pension" },
        { key: "medical", label: "Medical" },
        { key: "maternity", label: "Maternity" },
      ]}
      data={[
        { label: "Jul", values: { pension: 23.4e9, medical: 9.9e9, maternity: 1.9e9 } },
        { label: "Aug", values: { pension: 23.1e9, medical: 9.9e9, maternity: 1.9e9 } },
        { label: "Sep", values: { pension: 23.8e9, medical: 10.1e9, maternity: 1.9e9 } },
        { label: "Oct", values: { pension: 24.2e9, medical: 10.2e9, maternity: 2.0e9 } },
        { label: "Nov", values: { pension: 24.0e9, medical: 10.1e9, maternity: 2.0e9 } },
        { label: "Dec", values: { pension: 24.6e9, medical: 10.4e9, maternity: 2.1e9 } },
      ]}
    />
  );
}
