import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function EmployerStatementPage() {
  return (
    <header className="grid gap-8">
      <Breadcrumbs text={{ navigation: "October statement breadcrumb" }}>
        <BreadcrumbItem href="#employers">Employers</BreadcrumbItem>
        <BreadcrumbItem href="#employers/EMP-104233">Kigali Health Supplies Ltd</BreadcrumbItem>
        <BreadcrumbItem href="#employers/EMP-104233/statements">Statements</BreadcrumbItem>
        <BreadcrumbItem href="#employers/EMP-104233/statements/2026">2026</BreadcrumbItem>
        <BreadcrumbItem>October 2026</BreadcrumbItem>
      </Breadcrumbs>
      <h4 className="text-heading-4 text-primary">October 2026</h4>
      <p className="text-caption-regular text-secondary">Total due RWF 4,812,600 · Paid on 14 November 2026</p>
    </header>
  );
}
