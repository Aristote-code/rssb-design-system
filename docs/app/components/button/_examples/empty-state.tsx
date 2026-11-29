import { NoEmployeesIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

/* The one primary action of an empty page sits in the EmptyState, with the picture for the scenario. */
export default function EmptyStateCallToAction() {
  return (
    <EmptyState
      media={<NoEmployeesIllustration />}
      titleAs="h4"
      title="No employees yet"
      description="Add the people you employ so you can declare their salaries and pay contributions."
      actions={<Button leadingIcon="user-add">Add your first employee</Button>}
      className="w-full"
    />
  );
}
