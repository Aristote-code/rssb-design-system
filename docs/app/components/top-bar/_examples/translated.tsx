"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

export function Translated() {
  return (
    <TopBar lang="rw" titleAs="p" title="Imenyekanisha ry'imisanzu">
      <TopBarLanguage defaultValue="rw" text={{ language: "Ururimi" }} />
      <TopBarNotifications count={2} text={{ notifications: "Ubutumwa", unread: (count) => `${count} bushya` }} />
      <UserChip name="Uwase Mutoni" role="Umuyobozi w'ikigo">
        <DropdownMenuItem leadingIcon="profile-circle">Umwirondoro</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sohoka</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
