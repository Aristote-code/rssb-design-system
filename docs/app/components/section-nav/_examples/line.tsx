import { SectionNav } from "@/registry/ui/section-nav";

export function LineRail() {
  return (
    <SectionNav
      variant="line"
      layout="vertical"
      title="On this page"
      current="who-can-apply"
      items={[
        { id: "overview", label: "Overview" },
        { id: "who-can-apply", label: "Who can apply" },
        { id: "documents", label: "Documents you need" },
        { id: "how-to-apply", label: "How to apply" },
        { id: "after", label: "After you apply" },
      ]}
      className="w-sidenav-width"
    />
  );
}
