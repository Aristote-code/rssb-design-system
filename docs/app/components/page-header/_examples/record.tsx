import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

export function MemberRecordHeader() {
  return (
    <PageHeader titleAs="h2"
      avatar={<Avatar size="xl" name="Kamikazi Eliane" decorative />}
      title="Kamikazi Eliane"
      badge={<Badge size="md">Deceased</Badge>}
      meta={["RSSB number 10467015E", "Old-age pension"]}
      actions={<Button variant="outline" leadingIcon="user-edit">Update profile</Button>}
    />
  );
}
