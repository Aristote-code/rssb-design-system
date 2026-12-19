"use client";

import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import {
  SideNavigation,
  SideNavigationFooter,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationProvider,
  SideNavigationSection,
} from "@/registry/ui/side-navigation";
import { TopBar, TopBarNotifications } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

export function AppShell() {
  return (
    <SideNavigationProvider>
      <div className="flex w-full items-stretch bg-page">
        <SideNavigation className="shrink-0">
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
          </SideNavigationSection>
          <SideNavigationFooter>
            <SideNavigationSection>
              <SideNavigationItem href="#settings" icon="setting-2">
                Settings
              </SideNavigationItem>
            </SideNavigationSection>
          </SideNavigationFooter>
        </SideNavigation>
        <div className="flex min-w-0 flex-1 flex-col bg-surface">
          <TopBar
            breadcrumbs={
              <Breadcrumbs text={{ navigation: "Employer portal breadcrumb" }}>
                <BreadcrumbItem>Declarations</BreadcrumbItem>
              </Breadcrumbs>
            }
          >
            <TopBarNotifications count={3} />
            <UserChip name="Uwase Mutoni" role="Employer administrator" organisation="Umucyo Builders Ltd">
              <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
            </UserChip>
          </TopBar>
          <div className="flex flex-col gap-8 p-24">
            <p className="m-0 text-content-bold text-primary">November 2026</p>
            <p className="m-0 text-content-regular text-secondary">2 declarations wait for your review before 15 December.</p>
          </div>
        </div>
      </div>
    </SideNavigationProvider>
  );
}
