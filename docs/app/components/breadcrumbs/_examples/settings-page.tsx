import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function SecuritySettingsPage() {
  return (
    <header className="grid gap-8">
      <Breadcrumbs text={{ navigation: "Security settings breadcrumb" }}>
        <BreadcrumbItem href="#settings">Settings</BreadcrumbItem>
        <BreadcrumbItem>Security</BreadcrumbItem>
      </Breadcrumbs>
      <h4 className="text-heading-4 text-primary">Security</h4>
      <p className="text-caption-regular text-secondary">PIN, two-step verification and signed-in devices</p>
    </header>
  );
}
