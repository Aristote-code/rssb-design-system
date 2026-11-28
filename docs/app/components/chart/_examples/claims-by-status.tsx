import { Chart } from "@/registry/ui/chart";

export function ClaimsByStatus() {
  return (
    <Chart
      variant="donut"
      title="Medical claims by status, November"
      summary="Seven in ten claims are paid; 6% were rejected."
      categoryLabel="Status"
      totalLabel="Claims"
      series={[{ key: "claims", label: "Claims" }]}
      data={[
        { label: "Paid", colour: "success", icon: "status-success", values: { claims: 5_912 } },
        { label: "In review", colour: "warning", icon: "status-warning", values: { claims: 1_264 } },
        { label: "Not yet assessed", colour: "neutral", icon: "clock", values: { claims: 731 } },
        { label: "Rejected", colour: "error", icon: "status-error", values: { claims: 505 } },
      ]}
    />
  );
}
