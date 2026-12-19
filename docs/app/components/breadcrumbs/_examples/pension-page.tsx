import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function PensionApplicationPage() {
  return (
    <header className="grid gap-8">
      <Breadcrumbs text={{ navigation: "Pension application breadcrumb" }}>
        <BreadcrumbItem href="#home">Home</BreadcrumbItem>
        <BreadcrumbItem href="#pensions">Pensions</BreadcrumbItem>
        <BreadcrumbItem>Apply for an old-age pension</BreadcrumbItem>
      </Breadcrumbs>
      <h4 className="text-heading-4 text-primary">Apply for an old-age pension</h4>
      <p className="text-caption-regular text-secondary">About 15 minutes · You need your national ID and bank details</p>
    </header>
  );
}
