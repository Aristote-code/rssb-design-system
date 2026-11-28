import { Chart } from "@/registry/ui/chart";

export function PaymentsByDaysLate() {
  return (
    <Chart
      variant="donut"
      palette="sequential"
      title="Employer payments by days late, November"
      summary="81% of employers paid on time; 4% paid more than 30 days late."
      categoryLabel="Paid"
      totalLabel="Employers"
      series={[{ key: "employers", label: "Employers" }]}
      data={[
        { label: "On time", values: { employers: 9_734 } },
        { label: "1 to 7 days late", values: { employers: 1_208 } },
        { label: "8 to 30 days late", values: { employers: 571 } },
        { label: "More than 30 days late", values: { employers: 489 } },
      ]}
    />
  );
}
