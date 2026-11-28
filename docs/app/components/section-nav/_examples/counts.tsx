import { SectionNav } from "@/registry/ui/section-nav";

export function WithCounts() {
  return (
    <SectionNav
      layout="vertical"
      title="Declaration review"
      current="employees"
      items={[
        { id: "summary", label: "Summary" },
        { id: "employees", label: "Employees", count: 48 },
        { id: "issues", label: "Issues to fix", count: 3, countTone: "error" },
        { id: "payment", label: "Payment" },
      ]}
      className="w-sidenav-width"
    />
  );
}
