import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

export function NameOnly() {
  return (
    <UserChip name="Mukamana Alice">
      <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
