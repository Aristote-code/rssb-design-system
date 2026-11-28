import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

export function PensionerLifeCertificate() {
  return (
    <BottomNavigation position="static" aria-label="Pension services">
      <BottomNavigationItem href="#home" icon="home-3">
        Home
      </BottomNavigationItem>
      <BottomNavigationItem href="#pension" icon="wallet">
        Pension
      </BottomNavigationItem>
      <BottomNavigationItem href="#certificate" icon="user-tick" dot dotLabel="life certificate due" current>
        Certificate
      </BottomNavigationItem>
      <BottomNavigationItem href="#help" icon="message-question">
        Help
      </BottomNavigationItem>
    </BottomNavigation>
  );
}
