import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function DeclarationPage() {
  return (
    <header className="grid gap-8">
      <Breadcrumbs text={{ navigation: "November declaration breadcrumb" }}>
        <BreadcrumbItem href="#contributions">Contributions</BreadcrumbItem>
        <BreadcrumbItem href="#contributions/2026">2026</BreadcrumbItem>
        <BreadcrumbItem>November declaration</BreadcrumbItem>
      </Breadcrumbs>
      <h4 className="text-heading-4 text-primary">November declaration</h4>
      <p className="text-caption-regular text-secondary">Due on 15 December 2026 · 48 employees</p>
    </header>
  );
}
