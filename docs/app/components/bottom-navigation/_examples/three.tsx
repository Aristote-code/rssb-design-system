import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

export function ThreeDestinations() {
  return (
    <BottomNavigation position="static">
      <BottomNavigationItem href="#home" icon="home-3" current>
        Home
      </BottomNavigationItem>
      <BottomNavigationItem href="#visits" icon="hospital">
        Visits
      </BottomNavigationItem>
      <BottomNavigationItem href="#profile" icon="profile-circle">
        Profile
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
