import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

export function KinyarwandaNavigation() {
  return (
    <BottomNavigation position="static" aria-label="Ibikubiyemo" lang="rw">
      <BottomNavigationItem href="#ahabanza" icon="home-3" current>
        Ahabanza
      </BottomNavigationItem>
      <BottomNavigationItem href="#imisanzu" icon="wallet-money">
        Imisanzu
      </BottomNavigationItem>
      <BottomNavigationItem href="#ubusabe" icon="document-text" count={1} countLabel="bushya">
        Ubusabe
      </BottomNavigationItem>
      <BottomNavigationItem href="#ikarita" icon="personalcard">
        Ikarita
      </BottomNavigationItem>
      <BottomNavigationItem href="#konti" icon="profile-circle">
        Konti
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
