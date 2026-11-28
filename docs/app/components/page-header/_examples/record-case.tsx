import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { PageHeader } from "@/registry/ui/page-header";

export function CaseRecordHeader() {
  return (
    <PageHeader titleAs="h2"
      avatar={<Avatar size="xl" name="Chantal Maombi" decorative />}
      title="Chantal Maombi"
      description="Deceased member"
      badge={
        <Badge size="md" variant="primary" showIcon>
          In review
        </Badge>
      }
      meta={["Case ID OH260600010", "Incident type: automobile accident"]}
    />
  );
}
