import { Badge } from "@/registry/ui/badge";
import { PageHeader } from "@/registry/ui/page-header";

/* One solid badge on a record header: the thing staff must see before anything else. */
export function OverdueEmployer() {
  return (
    <PageHeader
      titleAs="h2"
      icon="building"
      title="Umucyo Builders Ltd"
      badge={
        <Badge size="md" variant="error" appearance="solid" showIcon>
          Declaration overdue
        </Badge>
      }
      meta={["Employer number 102938", "TIN 103 445 829"]}
    />
  );
}
