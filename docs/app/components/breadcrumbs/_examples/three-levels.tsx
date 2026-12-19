import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function EmployeeTrail() {
  return (
    <Breadcrumbs text={{ navigation: "Employee breadcrumb" }}>
      <BreadcrumbItem href="#employees">Employees</BreadcrumbItem>
      <BreadcrumbItem href="#employees/uwimana-marie-claire">Uwimana Marie Claire</BreadcrumbItem>
      <BreadcrumbItem>Edit details</BreadcrumbItem>
    </Breadcrumbs>
  );
}
