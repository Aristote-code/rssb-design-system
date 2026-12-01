import { SideNavigation, SideNavigationItem, SideNavigationSection, SideNavigationHeader } from "@/registry/ui/side-navigation";

export function Translated() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-24">
      <SideNavigation mode="panel" lang="rw" aria-label="Ibikubiyemo">
        <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Serivisi z'abanyamuryango" subtitle="Umunyamuryango" />
        <SideNavigationSection>
          <SideNavigationItem href="#ahabanza" icon="home-3">
            Ahabanza
          </SideNavigationItem>
          <SideNavigationItem href="#imenyekanisha" icon="document-text" current count={2} countLabel="bishya">
            Imenyekanisha ry&apos;imisanzu y&apos;abakozi
          </SideNavigationItem>
          <SideNavigationItem href="#abakozi" icon="profile-2user">
            Abakozi
          </SideNavigationItem>
        </SideNavigationSection>
      </SideNavigation>
      <SideNavigation mode="panel" lang="fr" aria-label="Principal">
        <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Services aux membres" subtitle="Membre" />
        <SideNavigationSection>
          <SideNavigationItem href="#tableau" icon="home-3">
            Tableau de bord
          </SideNavigationItem>
          <SideNavigationItem href="#declarations" icon="document-text" current count={2} countLabel="nouvelles">
            Déclarations des cotisations des employés
          </SideNavigationItem>
          <SideNavigationItem href="#employes" icon="profile-2user">
            Employés
          </SideNavigationItem>
        </SideNavigationSection>
      </SideNavigation>
    </div>
  );
}
