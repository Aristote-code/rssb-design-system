import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function StatesTrail() {
  return (
    <Breadcrumbs text={{ navigation: "Claim documents breadcrumb" }}>
      <BreadcrumbItem href="#claims">Claims</BreadcrumbItem>
      <BreadcrumbItem href="#claims/CLM-2026-0142">CLM-2026-0142</BreadcrumbItem>
      <BreadcrumbItem>Hospital invoice</BreadcrumbItem>
    </Breadcrumbs>
  );
}
