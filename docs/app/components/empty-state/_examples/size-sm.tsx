import { NoDependantsIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { EmptyState } from "@/registry/ui/empty-state";

export function DependantsInACard() {
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle as="h2">Medical cover</CardTitle>
      </CardHeader>
      <EmptyState media={<NoDependantsIllustration />}
        size="sm"
        titleAs="h3"
        icon="profile-2user"
        title="No dependants added"
        description="Add your spouse and children so they are covered by your medical insurance."
        actions={
          <Button variant="secondary" leadingIcon="user-add">
            Add dependant
          </Button>
        }
      />
    </Card>
  );
}
