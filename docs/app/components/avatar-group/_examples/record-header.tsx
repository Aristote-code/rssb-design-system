import { AvatarGroup } from "@/registry/ui/avatar-group";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

export function CaseHeaderWithReviewers() {
  return (
    <PageHeader
      titleAs="h2"
      icon="health"
      title="Occupational hazard claim"
      badge={
        <Badge size="md" variant="primary" showIcon>
          In review
        </Badge>
      }
      meta={["Case ID OH260600011", "Niyonzima Jean Bosco", "Opened 3 November 2026"]}
      actions={
        <>
          <AvatarGroup label="Reviewers" people={[{ name: "Uwase Mutoni" }, { name: "Mugisha Eric" }, { name: "Ingabire Diane" }]} />
          <Button variant="primary">Approve claim</Button>
        </>
      }
    />
  );
}
