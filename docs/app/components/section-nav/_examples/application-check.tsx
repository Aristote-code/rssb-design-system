import { SectionNav } from "@/registry/ui/section-nav";

export function ApplicationCheck() {
  return (
    <SectionNav
      variant="line"
      layout="vertical"
      title="Check your answers"
      current="ac-bank"
      items={[
        { id: "ac-personal", label: "Personal details" },
        { id: "ac-employment", label: "Employment history" },
        { id: "ac-bank", label: "Bank account" },
        { id: "ac-documents", label: "Documents" },
      ]}
      className="w-sidenav-width"
    />
  );
}
