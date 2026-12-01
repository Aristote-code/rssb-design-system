"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { SideNavigation, SideNavigationItem, SideNavigationProvider, SideNavigationSection, SideNavigationHeader } from "@/registry/ui/side-navigation";
import { TopBar, TopBarNotifications } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

export function MenuButton() {
  return (
    <SideNavigationProvider>
      <TopBar titleAs="p" title="Dependants">
        <TopBarNotifications count={1} />
        <UserChip name="Habimana Eric" role="Member">
          <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
        </UserChip>
      </TopBar>
      {/* mode="drawer" keeps the drawer at every width for this preview; in a product leave mode out ("auto"). */}
      <SideNavigation mode="drawer">
        <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Employer portal" subtitle="Umucyo Builders Ltd" />
        <SideNavigationSection>
          <SideNavigationItem href="#dashboard" icon="home-3">
            Dashboard
          </SideNavigationItem>
          <SideNavigationItem href="#claims" icon="receipt-text">
            Claims
          </SideNavigationItem>
          <SideNavigationItem href="#dependants" icon="people" current>
            Dependants
          </SideNavigationItem>
          <SideNavigationItem href="#payments" icon="card">
            Payments
          </SideNavigationItem>
        </SideNavigationSection>
      </SideNavigation>
    </SideNavigationProvider>
  );
}
