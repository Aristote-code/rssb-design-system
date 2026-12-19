import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function EditEmployeePage() {
  return (
    <header className="grid gap-8">
      <Breadcrumbs text={{ navigation: "Edit employee breadcrumb" }}>
        <BreadcrumbItem href="#employees">Employees</BreadcrumbItem>
        <BreadcrumbItem href="#employees/uwimana">Uwimana Marie Claire</BreadcrumbItem>
        <BreadcrumbItem>Edit details</BreadcrumbItem>
      </Breadcrumbs>
      <h4 className="text-heading-4 text-primary">Edit details</h4>
      <p className="text-caption-regular text-secondary">Uwimana Marie Claire · RSSB number 1199780012345678</p>
    </header>
  );
}
