import { SummaryTotal } from "@/registry/ui/summary-total";

export function Invoice() {
  return (
    <SummaryTotal
      title="Invoice for November 2026"
      items={[
        { label: "Pension (6% of gross salaries)", value: "RWF 2,460,000" },
        { label: "Occupational hazards (2%)", value: "RWF 820,000" },
        { label: "Maternity leave (0.6%)", value: "RWF 246,000" },
      ]}
      label="Amount due"
      value="RWF 3,526,000"
      description="Due by 15 December 2026"
    />
  );
}
