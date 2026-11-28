import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/ui/dropdown-menu";
import { Icon } from "@/registry/ui/icon";
import { PageHeader } from "@/registry/ui/page-header";

export function ApplicationDetailHeader() {
  return (
    <PageHeader titleAs="h2"
      backHref="#applications"
      backLabel="Pension applications"
      avatar={<Avatar size="xl" name="Josette Mukamwiza" decorative />}
      title="Josette Mukamwiza"
      badge={
        <Badge size="md" variant="warning" showIcon>
          Changes requested
        </Badge>
      }
      meta={["Application APP-2026-00871", "Survivor's pension", "Spouse"]}
      actions={
        <>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" iconOnly aria-label="More actions for application APP-2026-00871">
                <Icon name="more" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem leadingIcon="printer">Print application</DropdownMenuItem>
              <DropdownMenuItem leadingIcon="document-download">Download documents</DropdownMenuItem>
              <DropdownMenuItem leadingIcon="close-circle" variant="destructive">
                Stop the application
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button>Update life certificate</Button>
        </>
      }
    />
  );
}
