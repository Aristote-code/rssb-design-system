import { SideNavigation, SideNavigationGroup, SideNavigationItem, SideNavigationSection, SideNavigationHeader } from "@/registry/ui/side-navigation";

export function Groups() {
  return (
    <SideNavigation mode="panel" aria-label="Benefits office">
      <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Benefits office" subtitle="Pension officer" />
      <SideNavigationSection>
        <SideNavigationItem href="#home" icon="home-3">
          Home
        </SideNavigationItem>
        <SideNavigationGroup icon="briefcase" label="Applications">
          <SideNavigationItem href="#old-age">Old age pension</SideNavigationItem>
          <SideNavigationItem href="#occupational-hazard" current>
            Occupational hazard
          </SideNavigationItem>
          <SideNavigationItem href="#survivors">Survivor&apos;s pension</SideNavigationItem>
        </SideNavigationGroup>
        <SideNavigationGroup icon="money" label="Benefits">
          <SideNavigationItem href="#daily-allowance">Daily allowance</SideNavigationItem>
          <SideNavigationItem href="#funeral">Funeral benefit</SideNavigationItem>
        </SideNavigationGroup>
      </SideNavigationSection>
    </SideNavigation>
  );
}
