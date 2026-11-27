import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

export function WithOrganisation() {
  return (
    <UserChip name="Ingabire Claudine" role="Health facility officer" organisation="Isoko Health Centre">
      <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
