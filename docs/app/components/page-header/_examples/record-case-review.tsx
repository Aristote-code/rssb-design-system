import { Badge, badgeStatusVariants } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/ui/dropdown-menu";
import { Icon } from "@/registry/ui/icon";
import { PageHeader } from "@/registry/ui/page-header";

export function CaseReviewHeader() {
  return (
    <PageHeader
      titleAs="h2"
      backHref="#claims"
      backLabel="Claims queue"
      icon="health"
      title="Occupational hazard claim"
      badge={
        <Badge size="md" variant={badgeStatusVariants["in-review"]} showIcon>
          In review
        </Badge>
      }
      meta={["Case ID OH260600011", "Niyonzima Jean Bosco, RSSB number 10233419K", "Opened 3 November 2026"]}
      actions={
        <>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="ghost" iconOnly aria-label="More actions for case OH260600011">
                <Icon name="more" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem leadingIcon="user">Reassign case</DropdownMenuItem>
              <DropdownMenuItem leadingIcon="document-download">Download case file</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="secondary">Request changes</Button>
          <Button variant="primary">Approve claim</Button>
        </>
      }
    />
  );
}
