import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

export function IshemaMemberNavigation() {
  return (
    <BottomNavigation position="static" aria-label="Ishema">
      <BottomNavigationItem href="#home" icon="home-3">
        Home
      </BottomNavigationItem>
      <BottomNavigationItem href="#card" icon="personalcard" current>
        Card
      </BottomNavigationItem>
      <BottomNavigationItem href="#facilities" icon="hospital">
        Facilities
      </BottomNavigationItem>
      <BottomNavigationItem href="#family" icon="profile-2user">
        Family
      </BottomNavigationItem>
      <BottomNavigationItem href="#profile" icon="profile-circle">
        Profile
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
