import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function DeclarationTrail() {
  return (
    <Breadcrumbs text={{ navigation: "Declaration breadcrumb" }}>
      <BreadcrumbItem href="#contributions">Contributions</BreadcrumbItem>
      <BreadcrumbItem>November declaration</BreadcrumbItem>
    </Breadcrumbs>
  );
}
