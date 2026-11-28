import { NoEmployeesIllustration } from "@/registry/illustrations/no-employees";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

export function NoEmployees() {
  return (
    <EmptyState
      icon="people"
      media={<NoEmployeesIllustration />}
      title="No employees declared"
      description="Add the people you employ so you can declare their salaries and pay their contributions."
      actions={
        <>
          <Button variant="secondary" leadingIcon="document-upload">
            Import from a file
          </Button>
          <Button leadingIcon="user-add">Add employee</Button>
        </>
      }
    />
  );
}
