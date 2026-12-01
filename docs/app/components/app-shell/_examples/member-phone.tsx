"use client";

import { AppShell } from "@/registry/ui/app-shell";
import { Badge } from "@/registry/ui/badge";
import { BottomNavigationItem } from "@/registry/ui/bottom-navigation";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";
import { PageHeader } from "@/registry/ui/page-header";
import { SideNavigationItem, SideNavigationSection, SideNavigationHeader } from "@/registry/ui/side-navigation";
import { TopBar, TopBarNotifications } from "@/registry/ui/top-bar";

/* A docs preview of a 390 phone: layout="compact" pins the phone layout in this box. On a product
   screen leave contained, layout, mainId, navigationLabel, text and titleAs out: below 1024 the
   shell draws the Bottom navigation on its own. */
export function MemberClaimsPhone() {
  return (
    <div className="h-[calc(var(--rssb-space-64)_*_11)] w-full overflow-hidden rounded-lg border border-solid border-default">
      <AppShell
        contained
        layout="compact"
        variant="member"
        mainId="member-phone-main"
        navigationLabel="Member app"
        text={{ main: "Member app page" }}
        navigation={
          <>
            <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="My RSSB" subtitle="Member" />
            <SideNavigationSection  >
              <SideNavigationItem href="#home" icon="home-3">
                Home
              </SideNavigationItem>
              <SideNavigationItem href="#claims" icon="receipt-text" current>
                Claims
              </SideNavigationItem>
          </SideNavigationSection>
          </>
        }
        bottomNavigation={
          <>
            <BottomNavigationItem href="#home" icon="home-3">
              Home
            </BottomNavigationItem>
            <BottomNavigationItem href="#payments" icon="wallet-money">
              Payments
            </BottomNavigationItem>
            <BottomNavigationItem href="#claims" icon="receipt-text" current count={1}>
              Claims
            </BottomNavigationItem>
            <BottomNavigationItem href="#card" icon="personalcard">
              Card
            </BottomNavigationItem>
            <BottomNavigationItem href="#profile" icon="profile-circle">
              Profile
            </BottomNavigationItem>
          </>
        }
        topBar={
          <TopBar>
            <TopBarNotifications count={1} />
          </TopBar>
        }
      >
        <PageHeader titleAs="h2" title="Claims" description="Your medical, maternity and pension claims." />
        <ListRowCardGroup aria-label="Your claims">
          <ListRowCard
            href="#claim-0142"
            icon="receipt-text"
            title="Maternity leave"
            description="CLM-2026-0142 · Sent 12 Nov 2026"
            badge={<Badge variant="warning" showDot>Changes requested</Badge>}
          />
          <ListRowCard
            href="#claim-0117"
            icon="receipt-text"
            title="Medical refund"
            description="CLM-2026-0117 · Sent 3 Oct 2026"
            badge={<Badge variant="success" showDot>Paid</Badge>}
          />
          <ListRowCard
            href="#claim-0098"
            icon="receipt-text"
            title="Medical refund"
            description="CLM-2026-0098 · Sent 21 Aug 2026"
            badge={<Badge variant="success" showDot>Paid</Badge>}
          />
        </ListRowCardGroup>
      </AppShell>
    </div>
  );
}
