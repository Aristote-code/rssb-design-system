import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

export function PensionerMenu() {
  return (
    <UserChip name="Kayitesi Immaculée" role="Pensioner">
      <DropdownMenuItem leadingIcon="wallet-money" asChild>
        <a href="#payments">Pension payments</a>
      </DropdownMenuItem>
      <DropdownMenuItem leadingIcon="document-upload" asChild>
        <a href="#life-certificate">Life certificate</a>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
