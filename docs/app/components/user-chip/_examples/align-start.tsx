import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

export function SideNavigationFoot() {
  return (
    <div className="flex w-full flex-col gap-8 border-t border-default pt-16">
      <UserChip name="Ingabire Claudine" role="Claims officer" organisation="RSSB" align="start" className="w-full">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuItem leadingIcon="setting-2">Settings</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </div>
  );
}
