import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

export function HealthFacilityHeader() {
  return (
    <header className="flex w-full items-center justify-between gap-16 border-b border-default bg-surface px-16 py-8">
      <span className="text-content-bold text-primary">Medical claims</span>
      <UserChip name="Mugisha Patrick" role="Health facility officer" organisation="Ubuzima Polyclinic">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuItem leadingIcon="hospital">Facility details</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </header>
  );
}
