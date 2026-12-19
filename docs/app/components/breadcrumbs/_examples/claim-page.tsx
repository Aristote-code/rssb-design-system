import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function ClaimAttachmentsPage() {
  return (
    <header className="grid gap-8">
      <Breadcrumbs text={{ navigation: "Claim breadcrumb" }}>
        <BreadcrumbItem href="#claims">Claims</BreadcrumbItem>
        <BreadcrumbItem href="#claims/CLM-2026-0142">CLM-2026-0142</BreadcrumbItem>
        <BreadcrumbItem>Attachments</BreadcrumbItem>
      </Breadcrumbs>
      <h4 className="text-heading-4 text-primary">Attachments</h4>
      <p className="text-caption-regular text-secondary">3 files · Hospital invoice, prescription and referral letter</p>
    </header>
  );
}
