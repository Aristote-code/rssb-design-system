import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

export function EmployerRecordHeader() {
  return (
    <PageHeader titleAs="h2"
      avatar={<Avatar size="xl" kind="organisation" name="Umucyo Builders Ltd" decorative />}
      title="Umucyo Builders Ltd"
      badge={
        <Badge size="md" variant="success" showIcon>
          Up to date
        </Badge>
      }
      meta={["Employer number 102938", "Kicukiro, Kigali", "48 employees"]}
      actions={
        <>
          <Button variant="outline">Send a reminder</Button>
          <Button>View declarations</Button>
        </>
      }
    />
  );
}
