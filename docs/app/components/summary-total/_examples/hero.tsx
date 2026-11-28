import { SummaryTotal } from "@/registry/ui/summary-total";

export function BenefitComputation() {
  return (
    <SummaryTotal
      variant="highlight"
      title="Benefit computation"
      titleAs="h2"
      items={[
        { label: "Monthly pension", value: "RWF 380,000" },
        { label: "Arrears (2 months)", value: "RWF 60,000" },
        { label: "Income tax", value: "RWF 27,700", deduction: true },
      ]}
      label="Total payable"
      value="RWF 412,300"
      description="Paid on 25 December 2026 to Bank of Kigali, account ending 4821"
    />
  );
}
