import { SummaryTotal } from "@/registry/ui/summary-total";

export function PensionEstimate() {
  return (
    <SummaryTotal
      variant="highlight"
      title="Your pension estimate"
      items={[
        { label: "Average monthly salary (last 5 years)", value: "RWF 520,000" },
        { label: "Pension rate (180 months)", value: "30%" },
      ]}
      label="Monthly pension"
      value="RWF 156,000"
    />
  );
}
