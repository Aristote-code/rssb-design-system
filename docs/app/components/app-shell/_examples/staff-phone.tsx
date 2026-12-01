"use client";

import { AppShell } from "@/registry/ui/app-shell";
import { PageHeader } from "@/registry/ui/page-header";
import { SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/registry/ui/side-navigation";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/registry/ui/top-bar";

/* A docs preview of a phone or tablet: layout="compact" pins the drawer layout in this box. On a
   product screen leave contained, layout, mainId, navigationLabel, text and titleAs out: below 1024
   the shell draws the Menu button and the drawer on its own. */
export function StaffDrawer() {
  return (
    <div className="h-[calc(var(--rssb-space-64)_*_8)] w-full overflow-hidden rounded-lg border border-solid border-default">
      <AppShell
        contained
        layout="compact"
        variant="staff"
        persistCollapsed={false}
        mainId="staff-phone-main"
        navigationLabel="Compliance desk"
        text={{ main: "Compliance desk page" }}
        navigation={
          <>
            <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Compliance" subtitle="RSSB" />
            <SideNavigationSection>
              <SideNavigationItem href="#inspections" icon="clipboard-text" current count={3}>
                Inspections
              </SideNavigationItem>
              <SideNavigationItem href="#employers" icon="building">
                Employers
              </SideNavigationItem>
              <SideNavigationItem href="#penalties" icon="receipt">
                Penalties
              </SideNavigationItem>
            </SideNavigationSection>
          </>
        }
        topBar={
          <TopBar search={<TopBarSearchTrigger label="Search employers by name or TIN" shortcut={false} />}>
            <TopBarNotifications count={1} />
          </TopBar>
        }
      >
        <PageHeader titleAs="h2" title="Inspections" description="Site visits planned for this week." />
      </AppShell>
    </div>
  );
}
