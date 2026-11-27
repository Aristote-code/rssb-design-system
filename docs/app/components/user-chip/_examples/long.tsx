import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

export function LongNameAndRole() {
  return (
    <UserChip
      name="Niyonshuti Kagaba Jean de Dieu Etienne"
      role="Contributions and payroll administrator"
      organisation="Koperative Abahuzamugambi ba Nyamasheke"
    >
      <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
