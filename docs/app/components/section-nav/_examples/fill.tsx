import { SectionNav } from "@/registry/ui/section-nav";

export function FillRail() {
  return (
    <SectionNav
      layout="vertical"
      label="Claim sections"
      current="employer"
      items={[
        { id: "summary", label: "Summary" },
        { id: "member", label: "Member" },
        { id: "employer", label: "Employer" },
        { id: "documents", label: "Documents" },
        { id: "decision", label: "Decision" },
      ]}
      className="w-sidenav-width"
    />
  );
}
