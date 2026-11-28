"use client";

import { useState } from "react";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { SideNavigation, SideNavigationItem, SideNavigationProvider, SideNavigationSection } from "@/registry/ui/side-navigation";
import { TopBar, TopBarLanguage, TopBarNotifications, TopBarSearchTrigger } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

export function Fixtures() {
  const [searches, setSearches] = useState(0);
  const [language, setLanguage] = useState("en");
  return (
    <main id="main" className="flex flex-col gap-24 bg-page p-24">
      <h1>Top bar fixtures</h1>
      <div data-case="full">
        <TopBar data-testid="bar" title="Declarations">
          <TopBarLanguage value={language} onValueChange={setLanguage} />
          <TopBarNotifications count={3} data-testid="bell" />
          <UserChip name="Uwase Mutoni" role="Employer administrator">
            <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
          </UserChip>
        </TopBar>
        <p data-testid="language-value">{language}</p>
      </div>
      <div data-case="search">
        <TopBar search={<TopBarSearchTrigger data-testid="search" label="Search by case ID" onClick={() => setSearches((n) => n + 1)} />}>
          <TopBarNotifications data-testid="bell-empty" />
        </TopBar>
        <p data-testid="search-count">{searches}</p>
      </div>
      <div data-case="menu">
        <SideNavigationProvider>
          <TopBar title="Dependants" data-testid="menu-bar" />
          <SideNavigation mode="drawer" aria-label="Drawer">
            <SideNavigationSection>
              <SideNavigationItem href="#dependants" icon="people" current>
                Dependants
              </SideNavigationItem>
            </SideNavigationSection>
          </SideNavigation>
        </SideNavigationProvider>
      </div>
      <div data-case="long" className="max-w-measure-narrow">
        <TopBar lang="rw" title="Imenyekanisha ry'imisanzu y'abakozi bose" data-testid="long-bar">
          <TopBarNotifications count={2} label="Ubutumwa" countLabel="bushya" />
        </TopBar>
      </div>
    </main>
  );
}
