"use client";

import { AppShell } from "@/registry/ui/app-shell";
import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";
import { BottomNavigationItem } from "@/registry/ui/bottom-navigation";
import { PageHeader } from "@/registry/ui/page-header";
import { SideNavigationItem, SideNavigationSection, SideNavigationHeader } from "@/registry/ui/side-navigation";
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/registry/ui/top-bar";

/* Every word comes from the translation files: the skip link and the menu's names through text, the
   navigation's labels, the top bar's names. A docs preview: on a product screen leave contained,
   mainId, navigationLabel, the Breadcrumbs label and titleAs out. */
export function KinyarwandaMember() {
  return (
    <div lang="rw" className="h-[calc(var(--rssb-space-64)_*_10)] w-full overflow-hidden rounded-lg border border-solid border-default">
      <AppShell
        contained
        variant="member"
        mainId="rw-main"
        navigationLabel="Serivisi z'abanyamuryango"
        text={{ skipLink: "Simbukira ku bikubiyemo", main: "Ipaji ya serivisi" }}
        navigation={
          <>
            <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Serivisi z'abanyamuryango" subtitle="Umunyamuryango" />
            <SideNavigationSection  >
              <SideNavigationItem href="#ahabanza" icon="home-3">
                Ahabanza
              </SideNavigationItem>
              <SideNavigationItem href="#imisanzu" icon="wallet-money" current>
                Imisanzu
              </SideNavigationItem>
              <SideNavigationItem href="#ubusabe" icon="receipt-text" count={1} countLabel="bushya">
                Ubusabe
              </SideNavigationItem>
              <SideNavigationItem href="#ikarita" icon="personalcard">
                Ikarita
              </SideNavigationItem>
              <SideNavigationItem href="#umwirondoro" icon="profile-circle">
                Umwirondoro
              </SideNavigationItem>
          </SideNavigationSection>
          </>
        }
        bottomNavigation={
          <>
            <BottomNavigationItem href="#ahabanza" icon="home-3">
              Ahabanza
            </BottomNavigationItem>
            <BottomNavigationItem href="#imisanzu" icon="wallet-money" current>
              Imisanzu
            </BottomNavigationItem>
            <BottomNavigationItem href="#ubusabe" icon="receipt-text" count={1} countLabel="bushya">
              Ubusabe
            </BottomNavigationItem>
            <BottomNavigationItem href="#ikarita" icon="personalcard">
              Ikarita
            </BottomNavigationItem>
            <BottomNavigationItem href="#umwirondoro" icon="profile-circle">
              Umwirondoro
            </BottomNavigationItem>
          </>
        }
        topBar={
          <TopBar
            breadcrumbs={
              <Breadcrumbs label="Kinyarwanda breadcrumb">
                <BreadcrumbItem>Imisanzu</BreadcrumbItem>
              </Breadcrumbs>
            }
          >
            <TopBarLanguage defaultValue="rw" label="Ururimi" setDocumentLang={false} />
            <TopBarNotifications count={1} label="Ubutumwa" countLabel="bushya" />
          </TopBar>
        }
      >
        <PageHeader titleAs="h2" title="Imisanzu" hideTitle />
      </AppShell>
    </div>
  );
}
