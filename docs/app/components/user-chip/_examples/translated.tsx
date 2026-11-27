import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

export function InThreeLanguages() {
  return (
    <div className="flex flex-wrap items-center gap-16">
      <div lang="rw">
        <UserChip name="Habimana Eric" role="Umunyamuryango">
          <DropdownMenuItem leadingIcon="profile-circle">Umwirondoro</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Sohoka</DropdownMenuItem>
        </UserChip>
      </div>
      <div lang="en">
        <UserChip name="Habimana Eric" role="Member">
          <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
        </UserChip>
      </div>
      <div lang="fr">
        <UserChip name="Habimana Eric" role="Membre">
          <DropdownMenuItem leadingIcon="profile-circle">Profil</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Se déconnecter</DropdownMenuItem>
        </UserChip>
      </div>
    </div>
  );
}
