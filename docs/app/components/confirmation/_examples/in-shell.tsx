"use client";

import { DesktopFrame } from "@/components/docs/DesktopFrame";
import { AppShell } from "@/registry/ui/app-shell";
import { BottomNavigationItem } from "@/registry/ui/bottom-navigation";
import { Button } from "@/registry/ui/button";
import { Confirmation } from "@/registry/ui/confirmation";
import { SideNavigationItem, SideNavigationSection, SideNavigationHeader } from "@/registry/ui/side-navigation";
import { TopBar, TopBarNotifications } from "@/registry/ui/top-bar";

export function ConfirmationInShell() {
  return (
    <DesktopFrame>
      <AppShell
        contained
        variant="member"
        persistCollapsed={false}
        mainId="confirmation-shell-main"
        navigationLabel="Member navigation"
        text={{ main: "Claim sent" }}
        navigation={
          <>
            <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="My RSSB" subtitle="Member" />
            <SideNavigationSection  >
              <SideNavigationItem href="#home" icon="home-3">Home</SideNavigationItem>
              <SideNavigationItem href="#claims" icon="receipt-text" current>Claims</SideNavigationItem>
              <SideNavigationItem href="#profile" icon="profile-circle">Profile</SideNavigationItem>
          </SideNavigationSection>
          </>
        }
        bottomNavigation={
          <>
            <BottomNavigationItem href="#home" icon="home-3">Home</BottomNavigationItem>
            <BottomNavigationItem href="#claims" icon="receipt-text" current>Claims</BottomNavigationItem>
          </>
        }
        topBar={
          <TopBar>
            <TopBarNotifications count={0} />
          </TopBar>
        }
      >
        <div className="py-48">
          <Confirmation
            titleAs="h2"
            title="Claim sent"
            description="We will reply by SMS within 10 working days."
            reference="CLM-2026-0142"
            nextSteps={["A claims officer checks your documents.", "We pay the refund within 5 days of approval."]}
            actions={
              <Button asChild>
                <a href="#claims">Go to my claims</a>
              </Button>
            }
          />
        </div>
      </AppShell>
    </DesktopFrame>
  );
}
