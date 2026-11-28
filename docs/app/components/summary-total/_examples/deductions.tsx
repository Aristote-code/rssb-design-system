import { SummaryTotal } from "@/registry/ui/summary-total";

export function ClaimSettlement() {
  return (
    <SummaryTotal
      title="Claim settlement"
      items={[
        { label: "Medical costs approved", value: "RWF 1,180,000" },
        { label: "Transport to hospital", value: "RWF 70,000" },
        { label: "Advance already paid", value: "RWF 300,000", deduction: true },
        { label: "Not covered (private room)", value: "RWF 45,000", deduction: true },
      ]}
      label="Net amount"
      value="RWF 905,000"
    />
  );
}
