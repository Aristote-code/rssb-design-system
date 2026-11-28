import { PageHeader } from "@/registry/ui/page-header";

export function ApplyForPensionHeader() {
  return (
    <PageHeader titleAs="h2"
      backHref="#applications"
      backLabel="Applications"
      title="Apply for pension"
      description="Check the member's details, then choose the pension and the payment account."
    />
  );
}
