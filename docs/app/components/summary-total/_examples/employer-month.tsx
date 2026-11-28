import { SummaryTotal } from "@/registry/ui/summary-total";

export function EmployerMonth() {
  return (
    <SummaryTotal
      title="Medical scheme, November 2026"
      titleAs="h2"
      items={[
        { label: "Employer share (7.5% of basic salaries)", value: "RWF 1,575,000" },
        { label: "Employee share (7.5%)", value: "RWF 1,575,000" },
        { label: "Paid on 4 November", value: "RWF 1,000,000", deduction: true },
      ]}
      label="Still to pay"
      value="RWF 2,150,000"
      description="Due by 15 December 2026"
    />
  );
}
