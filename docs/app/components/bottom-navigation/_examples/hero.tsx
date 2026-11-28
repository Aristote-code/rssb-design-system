import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

export function MemberAppNavigation() {
  return (
    <BottomNavigation position="static">
      <BottomNavigationItem href="#home" icon="home-3" current>
        Home
      </BottomNavigationItem>
      <BottomNavigationItem href="#payments" icon="wallet-money">
        Payments
      </BottomNavigationItem>
      <BottomNavigationItem href="#claims" icon="document-text" count={1}>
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
