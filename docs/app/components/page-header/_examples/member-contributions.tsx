import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

export function MyContributionsHeader() {
  return (
    <PageHeader titleAs="h2"
      backHref="#home"
      backLabel="Home"
      title="My contributions"
      description="What your employers declared for you each month, for your pension and medical cover."
      actions={
        <Button variant="outline" leadingIcon="document-download">
          Download statement
        </Button>
      }
    />
  );
}
