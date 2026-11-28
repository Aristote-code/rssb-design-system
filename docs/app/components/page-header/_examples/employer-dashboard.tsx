import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

export function EmployerDashboardHeader() {
  return (
    <PageHeader titleAs="h2"
      title="Overview"
      description="November 2026 declaration is due by 15 December."
      actions={
        <>
          <Button variant="outline" leadingIcon="receipt-text">
            Statements
          </Button>
          <Button leadingIcon="money">Pay contributions</Button>
        </>
      }
    />
  );
}
