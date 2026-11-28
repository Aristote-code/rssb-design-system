import { SideNavigation, SideNavigationItem, SideNavigationSection } from "@/registry/ui/side-navigation";

export function Sections() {
  return (
    <SideNavigation mode="panel" aria-label="Claims office">
      <SideNavigationSection label="Claims">
        <SideNavigationItem href="#queue" icon="task-square" current count={12}>
          Review queue
        </SideNavigationItem>
        <SideNavigationItem href="#decided" icon="clipboard-tick">
          Decided claims
        </SideNavigationItem>
      </SideNavigationSection>
      <SideNavigationSection label="Reports">
        <SideNavigationItem href="#monthly" icon="chart">
          Monthly report
        </SideNavigationItem>
        <SideNavigationItem href="#facilities" icon="hospital">
          Facilities
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
