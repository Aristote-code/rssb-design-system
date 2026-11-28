import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

export function FrenchNavigation() {
  return (
    <BottomNavigation position="static" aria-label="Principal" lang="fr">
      <BottomNavigationItem href="#accueil" icon="home-3">
        Accueil
      </BottomNavigationItem>
      <BottomNavigationItem href="#cotisations" icon="wallet-money" current>
        Cotisations
      </BottomNavigationItem>
      <BottomNavigationItem href="#demandes" icon="document-text">
        Demandes de prestations
      </BottomNavigationItem>
      <BottomNavigationItem href="#carte" icon="personalcard">
        Carte
      </BottomNavigationItem>
      <BottomNavigationItem href="#profil" icon="profile-circle">
        Profil
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
