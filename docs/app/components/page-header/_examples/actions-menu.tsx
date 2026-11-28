import { Button } from "@/registry/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/registry/ui/dropdown-menu";
import { Icon } from "@/registry/ui/icon";
import { PageHeader } from "@/registry/ui/page-header";

export function EmployerHeaderMenu() {
  return (
    <PageHeader titleAs="h2"
      title="Employees"
      description="The people Umucyo Builders Ltd declares each month."
      actions={
        <>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" iconOnly aria-label="More actions for employees">
                <Icon name="more" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem leadingIcon="document-download">Download the list</DropdownMenuItem>
              <DropdownMenuItem leadingIcon="document-upload">Import from a file</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem leadingIcon="printer">Print</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button leadingIcon="user-add">Add employee</Button>
        </>
      }
    />
  );
}
