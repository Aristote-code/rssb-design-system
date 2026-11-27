import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

export function MemberPortalHeader() {
  return (
    <header className="flex w-full items-center justify-between gap-16 border-b border-default bg-surface px-16 py-8">
      <span className="text-content-bold text-primary">My RSSB</span>
      <UserChip name="Habimana Eric" role="Member">
        <DropdownMenuItem leadingIcon="profile-circle" asChild>
          <a href="#profile">Profile</a>
        </DropdownMenuItem>
        <DropdownMenuItem leadingIcon="document-text" asChild>
          <a href="#statement">Contribution statement</a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </header>
  );
}
