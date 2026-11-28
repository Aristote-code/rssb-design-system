import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

export function BenefitReviewHeader() {
  return (
    <PageHeader titleAs="h2"
      backHref="#benefits"
      backLabel="Benefits"
      avatar={<Avatar size="xl" name="Chantal Maombi" decorative />}
      title="Chantal Maombi"
      description="Survivor's benefit"
      badge={
        <Badge size="md" variant="primary" showIcon>
          In review
        </Badge>
      }
      meta={["Case ID OH260600010", "Requested on 1 Oct 2026"]}
      actions={
        <>
          <Button variant="outline">Request changes</Button>
          <Button>Approve benefit</Button>
        </>
      }
    />
  );
}
