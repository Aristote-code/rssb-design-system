import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

/* In the Top bar: the section's icon starts the trail, and the queue offers the pages beside it. */
export function SectionAndSiblings() {
  return (
    <Breadcrumbs text={{ navigation: "Pension applications breadcrumb" }}>
      <BreadcrumbItem href="#applications" icon="document-text">
        Applications
      </BreadcrumbItem>
      <BreadcrumbItem
        siblings={[
          { label: "Pension applications", href: "#queue", current: true },
          { label: "Occupational hazards", href: "#hazards" },
        ]}
        siblingsLabel="Pages beside Pension applications"
      >
        Pension applications
      </BreadcrumbItem>
    </Breadcrumbs>
  );
}
