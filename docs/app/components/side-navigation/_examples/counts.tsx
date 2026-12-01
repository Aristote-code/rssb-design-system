import { SideNavigation, SideNavigationItem, SideNavigationSection, SideNavigationHeader } from "@/registry/ui/side-navigation";

export function Counts() {
  return (
    <SideNavigation mode="panel" aria-label="Health facility">
      <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Health facility" subtitle="King Faisal Hospital" />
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
