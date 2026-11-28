import { SummaryTotal } from "@/registry/ui/summary-total";

export function NoTitle() {
  return (
    <SummaryTotal
      items={[
        { label: "Contribution for November", value: "RWF 45,000" },
        { label: "Late payment penalty", value: "RWF 4,500" },
      ]}
      label="To pay"
      value="RWF 49,500"
    />
  );
}
