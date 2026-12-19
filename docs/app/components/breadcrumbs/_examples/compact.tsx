import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function CompactTrail() {
  return (
    <Breadcrumbs text={{ navigation: "Attachments breadcrumb" }} layout="compact">
      <BreadcrumbItem href="#claims">Claims</BreadcrumbItem>
      <BreadcrumbItem href="#claims/CLM-2026-0142">CLM-2026-0142</BreadcrumbItem>
      <BreadcrumbItem>Attachments</BreadcrumbItem>
    </Breadcrumbs>
  );
}
