"use client";

import { DesktopFrame } from "@/components/docs/DesktopFrame";
import { AppShell } from "@/registry/ui/app-shell";
import { Button } from "@/registry/ui/button";
import { ErrorPage } from "@/registry/ui/error-page";
import { SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/registry/ui/side-navigation";
import { TopBar, TopBarNotifications } from "@/registry/ui/top-bar";

/* A claims officer opens a case they may not see: the App shell stays, the error takes the main
   region, and its title is the product page title (inShell: feature-bold), not the public heading-3. */
export function ForbiddenInShell() {
  return (
    <DesktopFrame>
      <AppShell
        contained
        variant="staff"
        persistCollapsed={false}
        mainId="error-shell-main"
        navigationLabel="Claims desk navigation"
        text={{ main: "No access" }}
        navigation={
          <>
            <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Claims desk" subtitle="RSSB" />
            <SideNavigationSection>
              <SideNavigationItem href="#dashboard" icon="home-3">Dashboard</SideNavigationItem>
              <SideNavigationItem href="#queue" icon="task-square" current>My queue</SideNavigationItem>
              <SideNavigationItem href="#members" icon="people">Members</SideNavigationItem>
            </SideNavigationSection>
          </>
        }
        topBar={
          <TopBar>
            <TopBarNotifications count={0} />
          </TopBar>
        }
      >
        <ErrorPage
          inShell
          titleAs="h2"
          kind="forbidden"
          description="Case CL-2026-00418 belongs to the Huye branch. Ask your branch manager if you need to work on it."
          actions={
            <>
              <Button variant="outline" leadingIcon="arrow-left">Go back</Button>
              <Button asChild>
                <a href="#queue">Go to my queue</a>
              </Button>
            </>
          }
        />
      </AppShell>
    </DesktopFrame>
  );
}
