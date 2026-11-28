"use client";

import { useState } from "react";
import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";
import type { IconName } from "@/registry/ui/icon";

const ITEMS: { id: string; label: string; icon: IconName }[] = [
  { id: "home", label: "Home", icon: "home-3" },
  { id: "contributions", label: "Contributions", icon: "wallet-money" },
  { id: "claims", label: "Claims", icon: "document-text" },
  { id: "profile", label: "Profile", icon: "profile-circle" },
];

export function CurrentFollowsThePage() {
  const [page, setPage] = useState("home");
  return (
    <BottomNavigation position="static" aria-label="Contributions app">
      {ITEMS.map((item) => (
        <BottomNavigationItem
          key={item.id}
          href={`#${item.id}`}
          icon={item.icon}
          current={page === item.id}
          onClick={(event) => {
            event.preventDefault();
            setPage(item.id);
          }}
        >
          {item.label}
        </BottomNavigationItem>
      ))}
    </BottomNavigation>
  );
}
