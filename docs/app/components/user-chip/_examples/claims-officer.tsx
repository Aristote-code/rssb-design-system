import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

export function ClaimsOfficerHeader() {
  return (
    <header className="flex w-full items-center justify-between gap-16 border-b border-default bg-surface px-16 py-8">
      <span className="text-content-bold text-primary">Claims review</span>
      <UserChip name="Ingabire Claudine" role="Claims officer" organisation="RSSB">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuItem leadingIcon="clock">Working hours</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </header>
  );
}
