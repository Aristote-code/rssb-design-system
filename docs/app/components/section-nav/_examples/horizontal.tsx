import { SectionNav } from "@/registry/ui/section-nav";

export function HorizontalRow() {
  return (
    <SectionNav
      layout="horizontal"
      current="medical"
      label="Review sections"
      items={[
        { id: "summary", label: "Summary" },
        { id: "member", label: "Member" },
        { id: "employer", label: "Employer" },
        { id: "medical", label: "Medical reports", count: 2 },
        { id: "documents", label: "Documents", count: 4 },
        { id: "decision", label: "Decision" },
      ]}
    />
  );
}
