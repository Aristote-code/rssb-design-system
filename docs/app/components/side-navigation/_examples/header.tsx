import { Icon } from "@/registry/ui/icon";
import { SideNavigation, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/registry/ui/side-navigation";

export function Header() {
  return (
    <SideNavigation mode="panel" aria-label="Imisanzu">
      <SideNavigationHeader
        href="#home"
        logo={
          <span className="flex size-avatar-40 items-center justify-center rounded-md bg-primary-subtle text-icon-brand">
            <Icon name="security-safe" variant="bulk" size={24} />
          </span>
        }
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
