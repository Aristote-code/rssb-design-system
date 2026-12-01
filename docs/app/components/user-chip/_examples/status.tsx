import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

export function WithStatus() {
  return (
    <div className="flex flex-wrap items-center gap-16">
      <UserChip name="Julie Ineza" role="Member" status={{ label: "RAMA eligible", tone: "success" }}>
        <DropdownMenuItem leadingIcon="profile-circle" asChild>
          <a href="#profile">Profile</a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
      <UserChip name="Habimana Eric" role="Member" status={{ label: "Cover ends 30 Dec", tone: "warning" }}>
        <DropdownMenuItem leadingIcon="health" asChild>
          <a href="#cover">Medical cover</a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
      <UserChip name="Kayitesi Immaculée" role="Pensioner" status={{ label: "Voluntary saver", tone: "neutral" }}>
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </div>
  );
}
