"use client";

import {
  SideNavigation,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationProvider,
  SideNavigationSection,
  SideNavigationTrigger,
} from "@/registry/ui/side-navigation";

export function Drawer() {
  return (
    <SideNavigationProvider>
      <SideNavigationTrigger />
      <SideNavigation mode="drawer" aria-label="Member menu">
        <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="My RSSB" subtitle="Member" />
        <SideNavigationSection>
          <SideNavigationItem href="#dashboard" icon="home-3" current>
            Dashboard
          </SideNavigationItem>
          <SideNavigationItem href="#claims" icon="receipt-text" count={1}>
            Claims
          </SideNavigationItem>
          <SideNavigationItem href="#dependants" icon="people">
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
