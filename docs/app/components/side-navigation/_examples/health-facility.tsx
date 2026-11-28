"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { Icon } from "@/registry/ui/icon";
import {
  SideNavigation,
  SideNavigationFooter,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationSection,
} from "@/registry/ui/side-navigation";
import { UserChip } from "@/registry/ui/user-chip";

export function HealthFacilityNavigation() {
  return (
    <SideNavigation mode="panel" aria-label="Ishema">
      <SideNavigationHeader
        logo={
          <span className="flex size-avatar-40 items-center justify-center rounded-md bg-primary-subtle text-icon-brand">
            <Icon name="security-safe" variant="bulk" size={24} />
          </span>
        }
        title="Ishema"
        subtitle="Isoko Health Centre"
      />
      <SideNavigationSection>
        <SideNavigationItem href="#dashboard" icon="home-3">
          Dashboard
        </SideNavigationItem>
        <SideNavigationItem href="#vouchers" icon="receipt" current>
          Vouchers
        </SideNavigationItem>
        <SideNavigationItem href="#claims" icon="receipt-text" count={3} countLabel="returned" countTone="error">
          Claims
        </SideNavigationItem>
        <SideNavigationItem href="#reports" icon="chart">
          Reports
        </SideNavigationItem>
      </SideNavigationSection>
      <SideNavigationFooter>
        <SideNavigationSection>
          <SideNavigationItem href="#settings" icon="setting-2">
            Settings
          </SideNavigationItem>
        </SideNavigationSection>
        <UserChip name="Mukamana Claudine" role="Facility officer" organisation="Isoko Health Centre" align="start" className="w-full">
          <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
        </UserChip>
      </SideNavigationFooter>
    </SideNavigation>
  );
}
