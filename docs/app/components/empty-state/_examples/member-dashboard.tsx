import { NoDependantsIllustration } from "@/registry/illustrations";
import { NoStatementsIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { EmptyState } from "@/registry/ui/empty-state";

export function MemberDashboard() {
  return (
    <div className="grid gap-24 sm:grid-cols-2">
      <Card as="section">
        <CardHeader>
          <CardTitle as="h2">Statements</CardTitle>
        </CardHeader>
        <EmptyState media={<NoStatementsIllustration />}
          size="sm"
          titleAs="h3"
          icon="document-text"
          title="No statements for 2025"
          description="Your 2025 statement is ready in January 2026."
          actions={
            <Button variant="secondary" leadingIcon="document-download">
              Download 2024 statement
            </Button>
          }
        />
      </Card>
      <Card as="section">
        <CardHeader>
          <CardTitle as="h2">Dependants</CardTitle>
        </CardHeader>
        <EmptyState media={<NoDependantsIllustration />}
          size="sm"
          titleAs="h3"
          icon="profile-2user"
          title="No dependants added"
          description="Add your spouse and children to cover them."
          actions={
            <Button variant="secondary" leadingIcon="user-add">
              Add dependant
            </Button>
          }
        />
      </Card>
    </div>
  );
}
