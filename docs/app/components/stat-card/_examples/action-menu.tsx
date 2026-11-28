import { Button } from "@/registry/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/ui/dropdown-menu";
import { Icon } from "@/registry/ui/icon";
import { StatCard } from "@/registry/ui/stat-card";

export function PensionsPaid() {
  return (
    <StatCard
      label="Pensions paid in November"
      value="RWF 9.8B"
      change="2%"
      trend="up"
      changeContext="vs October"
      action={
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" size="sm" iconOnly aria-label="More actions for pensions paid in November">
              <Icon name="more" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem leadingIcon="eye">View payments</DropdownMenuItem>
            <DropdownMenuItem leadingIcon="document-download">Download report</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    />
  );
}
