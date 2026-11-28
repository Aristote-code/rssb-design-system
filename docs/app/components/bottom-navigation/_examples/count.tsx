import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

export function WithCounts() {
  return (
    <BottomNavigation position="static" aria-label="Claims app">
      <BottomNavigationItem href="#home" icon="home-3" current>
        Home
      </BottomNavigationItem>
      <BottomNavigationItem href="#claims" icon="document-text" count={2} countLabel="need an answer">
        Claims
      </BottomNavigationItem>
      <BottomNavigationItem href="#messages" icon="messages-3" count={128}>
        Messages
      </BottomNavigationItem>
      <BottomNavigationItem href="#profile" icon="profile-circle">
        Profile
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
