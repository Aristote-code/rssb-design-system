import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

export function PensionerNavigation() {
  return (
    <BottomNavigation position="static" aria-label="Pensioner app">
      <BottomNavigationItem href="#home" icon="home-3">
        Home
      </BottomNavigationItem>
      <BottomNavigationItem href="#pension" icon="wallet" current>
        Pension
      </BottomNavigationItem>
      <BottomNavigationItem href="#payments" icon="receipt-text">
        Payments
      </BottomNavigationItem>
      <BottomNavigationItem href="#profile" icon="profile-circle">
        Profile
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
