import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

export function PensionApplicationsHeader() {
  return (
    <PageHeader titleAs="h2"
      title="Pension applications"
      description="Review old-age, invalidity and survivor's pension applications sent by members."
      actions={
        <>
          <Button variant="outline" leadingIcon="document-download">
            Export list
          </Button>
          <Button leadingIcon="add">New application</Button>
        </>
      }
    />
  );
}
