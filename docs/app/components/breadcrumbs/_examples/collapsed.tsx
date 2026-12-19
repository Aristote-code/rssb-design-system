import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function CollapsedTrail() {
  return (
    <Breadcrumbs text={{ navigation: "Correction breadcrumb" }}>
      <BreadcrumbItem href="#employers">Employers</BreadcrumbItem>
      <BreadcrumbItem href="#employers/EMP-104233">EMP-104233</BreadcrumbItem>
      <BreadcrumbItem href="#employers/EMP-104233/declarations">Declarations</BreadcrumbItem>
      <BreadcrumbItem href="#employers/EMP-104233/declarations/2026">2026</BreadcrumbItem>
      <BreadcrumbItem href="#employers/EMP-104233/declarations/2026/october">October declaration</BreadcrumbItem>
      <BreadcrumbItem>Corrections</BreadcrumbItem>
    </Breadcrumbs>
  );
}
