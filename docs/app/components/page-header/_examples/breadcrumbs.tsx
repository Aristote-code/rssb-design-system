import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

export function ClaimAttachmentsHeader() {
  return (
    <PageHeader titleAs="h2"
      breadcrumbs={
        <Breadcrumbs>
          <BreadcrumbItem href="#claims">Claims</BreadcrumbItem>
          <BreadcrumbItem href="#claim">CLM-2026-0142</BreadcrumbItem>
          <BreadcrumbItem>Attachments</BreadcrumbItem>
        </Breadcrumbs>
      }
      title="Attachments"
      description="Documents CHUK sent with this claim."
      actions={<Button variant="outline" leadingIcon="document-upload">Add a document</Button>}
    />
  );
}
