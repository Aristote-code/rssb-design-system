import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

export function FiveDestinations() {
  return (
    <BottomNavigation position="static" aria-label="Member app pages">
      <BottomNavigationItem href="#home" icon="home-3" current>
        Home
      </BottomNavigationItem>
      <BottomNavigationItem href="#payments" icon="wallet-money">
        Payments
      </BottomNavigationItem>
      <BottomNavigationItem href="#claims" icon="document-text">
        Claims
      </BottomNavigationItem>
      <BottomNavigationItem href="#card" icon="personalcard">
        Card
      </BottomNavigationItem>
      <BottomNavigationItem href="#profile" icon="profile-circle">
        Profile
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
