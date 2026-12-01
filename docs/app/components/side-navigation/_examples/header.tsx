import { SideNavigation, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/registry/ui/side-navigation";

export function Header() {
  return (
    <SideNavigation mode="panel" aria-label="Imisanzu">
      <SideNavigationHeader
        href="#home"
        logo={<img src="/rssb-logo.svg" alt="" />}
        title="Imisanzu"
        subtitle="Bralirwa Ltd"
      />
      <SideNavigationSection>
        <SideNavigationItem href="#dashboard" icon="home-3" current>
          Dashboard
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
