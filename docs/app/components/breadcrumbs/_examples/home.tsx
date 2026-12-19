import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function PublicPensionTrail() {
  return (
    <Breadcrumbs text={{ navigation: "Pension breadcrumb" }}>
      <BreadcrumbItem href="#home">Home</BreadcrumbItem>
      <BreadcrumbItem href="#pensions">Pensions</BreadcrumbItem>
      <BreadcrumbItem>Old-age pension</BreadcrumbItem>
    </Breadcrumbs>
  );
}
