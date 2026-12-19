import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function FiveLevelTrail() {
  return (
    <Breadcrumbs text={{ navigation: "Hospital invoice breadcrumb" }} maxItems={5}>
      <BreadcrumbItem href="#claims">Claims</BreadcrumbItem>
      <BreadcrumbItem href="#claims/medical">Medical insurance</BreadcrumbItem>
      <BreadcrumbItem href="#claims/medical/CLM-2026-0142">CLM-2026-0142</BreadcrumbItem>
      <BreadcrumbItem href="#claims/medical/CLM-2026-0142/attachments">Attachments</BreadcrumbItem>
      <BreadcrumbItem>Hospital invoice</BreadcrumbItem>
    </Breadcrumbs>
  );
}
