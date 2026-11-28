import { NoDependantsIllustration } from "@/registry/illustrations/no-dependants";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

export function DependantsOnAPage() {
  return (
    <EmptyState
      size="md"
      icon="profile-2user"
      media={<NoDependantsIllustration />}
      title="No dependants added"
      description="Add your spouse and children so they are covered by your medical insurance."
      actions={<Button leadingIcon="user-add">Add dependant</Button>}
    />
  );
}
