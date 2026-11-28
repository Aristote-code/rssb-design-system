import NextLink from "next/link";
import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";

export function RouterNavigation() {
  return (
    <BottomNavigation position="static" aria-label="Member portal">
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
  );
}
