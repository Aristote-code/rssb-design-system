import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function WrappingTrail() {
  return (
    <Breadcrumbs text={{ navigation: "Statement breadcrumb" }} layout="full">
      <BreadcrumbItem href="#statements">Statements</BreadcrumbItem>
      <BreadcrumbItem href="#statements/2026">2026 contribution statements</BreadcrumbItem>
      <BreadcrumbItem>Statement for Kigali Health Supplies Ltd, October 2026</BreadcrumbItem>
    </Breadcrumbs>
  );
}
