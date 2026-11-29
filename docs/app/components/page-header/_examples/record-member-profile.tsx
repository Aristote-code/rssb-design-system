import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

export function MemberProfileHeader() {
  return (
    <PageHeader
      titleAs="h2"
      backHref="#members"
      backLabel="Members"
      avatar={<Avatar size="xl" name="Uwase Mutoni" decorative />}
      title="Uwase Mutoni"
      badge={
        <Badge size="md" variant="success" showIcon>
          Active
        </Badge>
      }
      meta={["RSSB number 10467015E", "National ID 1 1995 8 0023450 0 22", "Member since March 2014"]}
      actions={
        <>
          <Button variant="secondary" leadingIcon="document-download">
            Download statement
          </Button>
          <Button variant="primary" leadingIcon="user-edit">
            Update profile
          </Button>
        </>
      }
    />
  );
}
