import { SideNavigation, SideNavigationItem, SideNavigationSection } from "@/registry/ui/side-navigation";

export function Counts() {
  return (
    <SideNavigation mode="panel" aria-label="Health facility">
      <SideNavigationSection>
        <SideNavigationItem href="#vouchers" icon="receipt" count={4}>
          Vouchers
        </SideNavigationItem>
        <SideNavigationItem href="#claims" icon="receipt-text" count={2} countLabel="returned" countTone="error">
          Claims
        </SideNavigationItem>
        <SideNavigationItem href="#reports" icon="chart">
          Reports
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
