import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

export function DeclarationsHeader() {
  return (
    <PageHeader titleAs="h2"
      title="Monthly declarations"
      description="Declare your employees' salaries and pay contributions by the 15th of the next month."
      actions={
        <>
          <Button variant="outline">Upload a file</Button>
          <Button>Declare November</Button>
        </>
      }
    />
  );
}
