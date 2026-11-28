import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

export function WithDot() {
  return (
    <BottomNavigation position="static" aria-label="Statements app">
      <BottomNavigationItem href="#home" icon="home-3" current>
        Home
      </BottomNavigationItem>
      <BottomNavigationItem href="#statements" icon="document-text" dot dotLabel="new statement">
        Statements
      </BottomNavigationItem>
      <BottomNavigationItem href="#profile" icon="profile-circle">
        Profile
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
