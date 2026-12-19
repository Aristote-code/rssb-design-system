"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import {
  SideNavigation,
  SideNavigationFooter,
  SideNavigationGroup,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationProvider,
  SideNavigationSection,
  SideNavigationTrigger,
} from "@/registry/ui/side-navigation";
import { UserChip } from "@/registry/ui/user-chip";

function Body() {
  return (
    <>
      <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Employer portal" subtitle="Umucyo Builders Ltd" />
      <SideNavigationSection label="Work">
        <SideNavigationItem href="#dashboard" icon="home-3" data-testid="item">
          Dashboard
        </SideNavigationItem>
        <SideNavigationItem href="#declarations" icon="document-text" current count={2} data-testid="current">
          Declarations
        </SideNavigationItem>
        <SideNavigationItem href="#claims" icon="receipt-text" count={3} countLabel="returned" countTone="error" data-testid="error-count">
          Claims
        </SideNavigationItem>
        <SideNavigationGroup icon="briefcase" label="Applications" data-testid="group">
          <SideNavigationItem href="#old-age" data-testid="nested">
            Old age pension
          </SideNavigationItem>
          <SideNavigationItem href="#hazard">Occupational hazard</SideNavigationItem>
        </SideNavigationGroup>
        <SideNavigationGroup icon="money" label="Benefits" data-testid="group-current">
          <SideNavigationItem href="#allowance" current>
            Daily allowance
          </SideNavigationItem>
        </SideNavigationGroup>
      </SideNavigationSection>
      <SideNavigationFooter>
        <SideNavigationSection>
          <SideNavigationItem href="#settings" icon="setting-2">
            Settings
          </SideNavigationItem>
        </SideNavigationSection>
        <UserChip name="Uwase Mutoni" role="Employer administrator" align="start" className="w-full">
          <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
        </UserChip>
      </SideNavigationFooter>
    </>
  );
}

export function Fixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 bg-page p-24">
      <h1>Side navigation fixtures</h1>
      <div data-case="panel" className="flex flex-wrap items-start gap-24">
        <SideNavigation mode="panel" data-testid="panel">
          {Body()}
        </SideNavigation>
        <div data-case="collapsible">
          <SideNavigation mode="panel" collapsible data-testid="collapsible" aria-label="Officer">
            {Body()}
          </SideNavigation>
        </div>
        <div data-case="collapsed">
          <SideNavigation mode="panel" collapsible defaultCollapsed data-testid="collapsed" aria-label="Collapsed">
            {Body()}
          </SideNavigation>
        </div>
        <div data-case="long" className="flex">
          <SideNavigation mode="panel" lang="rw" aria-label="Ibikubiyemo" data-testid="long">
            <SideNavigationSection>
              <SideNavigationItem href="#imenyekanisha" icon="document-text" current count={2} countLabel="bishya" data-testid="long-item">
                Imenyekanisha ry&apos;imisanzu y&apos;abakozi bose b&apos;ikigo
              </SideNavigationItem>
            </SideNavigationSection>
          </SideNavigation>
        </div>
      </div>
      <div data-case="drawer">
        <SideNavigationProvider>
          <SideNavigationTrigger data-testid="trigger" />
          <SideNavigation mode="drawer" aria-label="Drawer">
            {Body()}
          </SideNavigation>
        </SideNavigationProvider>
      </div>
      <div data-case="auto">
        <SideNavigationProvider>
          <SideNavigationTrigger data-testid="auto-trigger" />
          <SideNavigation data-testid="auto" aria-label="Auto">
            <SideNavigationSection>
              <SideNavigationItem href="#a" icon="home-3">
                Dashboard
              </SideNavigationItem>
            </SideNavigationSection>
          </SideNavigation>
        </SideNavigationProvider>
      </div>
      <div data-case="app-switcher" className="flex gap-24">
        <SideNavigation mode="panel" aria-label="Claims desk">
          <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />}
            title="Claims desk"
            subtitle="RSSB"
            apps={[
              { label: "Claims desk", href: "#claims-desk", icon: "clipboard-text", current: true },
              { label: "Compliance", href: "#compliance", icon: "shield-tick" },
              { label: "Benefits", href: "#benefits", icon: "money" },
            ]}
          />
          <SideNavigationSection>
            <SideNavigationItem href="#queue" icon="task-square" current>
              My queue
            </SideNavigationItem>
          </SideNavigationSection>
        </SideNavigation>
        <SideNavigation mode="panel" aria-label="Compliance collapsed" collapsible defaultCollapsed>
          <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />}
            title="Compliance"
            subtitle="RSSB"
            text={{ switchProduct: "Hindura serivisi" }}
            apps={[
              { label: "Claims desk", href: "#claims-desk", icon: "clipboard-text" },
              { label: "Compliance", href: "#compliance", icon: "shield-tick", current: true },
            ]}
          />
          <SideNavigationSection>
            <SideNavigationItem href="#employers" icon="building" current>
              Employers
            </SideNavigationItem>
          </SideNavigationSection>
        </SideNavigation>
      </div>
    </main>
  );
}
