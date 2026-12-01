import { SideNavigation, SideNavigationHeader, SideNavigationItem, SideNavigationSection, type SideNavigationApp } from "@/registry/ui/side-navigation";

const APPS: SideNavigationApp[] = [
  { label: "Claims desk", href: "#claims-desk", icon: "clipboard-text", current: true },
  { label: "Compliance", href: "#compliance", icon: "shield-tick" },
  { label: "Benefits", href: "#benefits", icon: "money" },
  { label: "Reports", href: "#reports", icon: "chart" },
];

export function AppSwitcher() {
  return (
    <SideNavigation mode="panel" aria-label="Claims desk">
      <SideNavigationHeader
        logo={<img src="/rssb-logo.svg" alt="" />}
        title="Claims desk"
        subtitle="RSSB"
        apps={APPS}
      />
      <SideNavigationSection>
        <SideNavigationItem href="#queue" icon="task-square" current count={12}>
          My queue
        </SideNavigationItem>
        <SideNavigationItem href="#cases" icon="briefcase">
          All cases
        </SideNavigationItem>
        <SideNavigationItem href="#payments" icon="card">
          Payments
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
