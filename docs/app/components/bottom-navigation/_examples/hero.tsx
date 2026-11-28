import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

/* label names the landmark when the docs page draws this example a second time; on a product screen leave it out ("Main"). */
export function MemberAppNavigation({ label }: { label?: string }) {
  return (
    <BottomNavigation position="static" aria-label={label}>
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
