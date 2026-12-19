import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

/* A long record name is cut on one line; its whole name stays for screen readers and on hover. */
export function LongNameTrail() {
  return (
    <Breadcrumbs text={{ navigation: "Employer statement breadcrumb" }}>
      <BreadcrumbItem href="#members" icon="people">
        Members
      </BreadcrumbItem>
      <BreadcrumbItem href="#employers">Employers</BreadcrumbItem>
      <BreadcrumbItem>Kigali Health Supplies and Medical Equipment Distribution Company Ltd</BreadcrumbItem>
    </Breadcrumbs>
  );
}
