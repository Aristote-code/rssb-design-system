import type { Metadata } from "next";
import NextLink from "next/link";
import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

/**
 * Test fixture (not in the nav, not indexed): every Bottom navigation length, state and slot, one per
 * [data-case] cell, for tests/bottom-navigation.test.mjs and the review screenshots.
 */
export const metadata: Metadata = { title: "Bottom navigation fixtures", robots: { index: false } };

export default function BottomNavigationFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 pb-64 text-primary">
      <h1 className="text-heading-4">Bottom navigation fixtures</h1>
      <div data-case="five" className="w-full max-w-measure-narrow">
        <BottomNavigation position="static" aria-label="Five">
          <BottomNavigationItem href="#home" icon="home-3" current>
            Home
          </BottomNavigationItem>
          <BottomNavigationItem href="#contributions" icon="wallet-money">
            Contributions
          </BottomNavigationItem>
          <BottomNavigationItem href="#claims" icon="document-text" count={3}>
            Claims
          </BottomNavigationItem>
          <BottomNavigationItem href="#card" icon="personalcard" dot dotLabel="new card">
            Card
          </BottomNavigationItem>
          <BottomNavigationItem href="#profile" icon="profile-circle">
            Profile
          </BottomNavigationItem>
        </BottomNavigation>
      </div>
      <div data-case="three" className="w-full max-w-measure-narrow">
        <BottomNavigation position="static" aria-label="Three">
          <BottomNavigationItem href="#home" icon="home-3">
            Home
          </BottomNavigationItem>
          <BottomNavigationItem href="#visits" icon="hospital" current>
            Visits
          </BottomNavigationItem>
          <BottomNavigationItem href="#profile" icon="profile-circle" count={250}>
            Profile
          </BottomNavigationItem>
        </BottomNavigation>
      </div>
      <div data-case="long" className="w-full max-w-measure-narrow" lang="fr">
        <BottomNavigation position="static" aria-label="Long">
          <BottomNavigationItem href="#a" icon="home-3" current>
            Accueil
          </BottomNavigationItem>
          <BottomNavigationItem href="#b" icon="wallet-money">
            Cotisations
          </BottomNavigationItem>
          <BottomNavigationItem href="#c" icon="document-text">
            Demandes de prestations
          </BottomNavigationItem>
          <BottomNavigationItem href="#d" icon="personalcard">
            Carte
          </BottomNavigationItem>
          <BottomNavigationItem href="#e" icon="profile-circle">
            Profil
          </BottomNavigationItem>
        </BottomNavigation>
      </div>
      <div data-case="router" className="w-full max-w-measure-narrow">
        <BottomNavigation position="static" aria-label="Router">
          <BottomNavigationItem asChild icon="home-3" current>
            <NextLink href="#home">Home</NextLink>
          </BottomNavigationItem>
          <BottomNavigationItem asChild icon="wallet-money">
            <NextLink href="#contributions">Contributions</NextLink>
          </BottomNavigationItem>
          <BottomNavigationItem asChild icon="profile-circle">
            <NextLink href="#profile">Profile</NextLink>
          </BottomNavigationItem>
        </BottomNavigation>
      </div>
      <div data-case="fixed">
        <BottomNavigation aria-label="Fixed">
          <BottomNavigationItem href="#home" icon="home-3" current>
            Home
          </BottomNavigationItem>
          <BottomNavigationItem href="#pension" icon="wallet">
            Pension
          </BottomNavigationItem>
          <BottomNavigationItem href="#profile" icon="profile-circle">
            Profile
          </BottomNavigationItem>
        </BottomNavigation>
      </div>
    </main>
  );
}
