import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

export function DependantsPanelHeader() {
  return (
    <PageHeader
      titleAs="h2"
      title="Dependants"
      description="People who receive a share of the survivor's pension."
      actions={
        <Button variant="outline" size="sm" leadingIcon="user-add">
          Add dependant
        </Button>
      }
    />
  );
}
