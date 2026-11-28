import { Avatar } from "@/registry/ui/avatar";
import { Button } from "@/registry/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/ui/dropdown-menu";
import { Icon } from "@/registry/ui/icon";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";

export function WithAction() {
  return (
    <ListRowCardGroup aria-label="Actions on a row">
      <ListRowCard
        icon="bank"
        title="Bank of Kigali"
        description="Account ending 4821"
        action={
          <Button variant="tertiary" size="sm" aria-label="Edit Bank of Kigali">
            Edit
          </Button>
        }
      />
      <ListRowCard
        avatar={<Avatar name="Iradukunda Ange" decorative />}
        title="Iradukunda Ange"
        description="Daughter · Born 4 July 2018"
        action={
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="ghost" size="sm" iconOnly aria-label="More actions for Iradukunda Ange">
                <Icon name="more" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem leadingIcon="edit">Edit details</DropdownMenuItem>
              <DropdownMenuItem leadingIcon="trash">Remove dependant</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />
    </ListRowCardGroup>
  );
}
