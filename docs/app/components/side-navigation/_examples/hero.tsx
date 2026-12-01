"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import {
  SideNavigation,
  SideNavigationFooter,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationSection,
} from "@/registry/ui/side-navigation";
import { UserChip } from "@/registry/ui/user-chip";

export function EmployerPortalNavigation() {
  return (
    <SideNavigation mode="panel">
      <SideNavigationHeader
        logo={<img src="/rssb-logo.svg" alt="" />}
        title="Employer portal"
        subtitle="Umucyo Builders Ltd"
      />
      <SideNavigationSection>
        <SideNavigationItem href="#dashboard" icon="home-3">
          Dashboard
        </SideNavigationItem>
        <SideNavigationItem href="#declarations" icon="document-text" current count={2}>
          Declarations
        </SideNavigationItem>
        <SideNavigationItem href="#contributions" icon="wallet-money">
          Contributions
        </SideNavigationItem>
        <SideNavigationItem href="#employees" icon="profile-2user">
          Employees
        </SideNavigationItem>
        <SideNavigationItem href="#payments" icon="card">
          Payments
        </SideNavigationItem>
      </SideNavigationSection>
      <SideNavigationFooter>
        <SideNavigationSection>
          <SideNavigationItem href="#settings" icon="setting-2">
            Settings
          </SideNavigationItem>
        </SideNavigationSection>
        <UserChip name="Uwase Mutoni" role="Employer administrator" organisation="Umucyo Builders Ltd" align="start" className="w-full">
          <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
        </UserChip>
      </SideNavigationFooter>
    </SideNavigation>
  );
}
