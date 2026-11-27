"use client";

import { useState } from "react";
import {
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

export function WithLanguage() {
  const [language, setLanguage] = useState("en");
  return (
    <UserChip name="Habimana Eric" role="Member">
      <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
        <DropdownMenuLabel>Language</DropdownMenuLabel>
        <DropdownMenuRadioItem value="rw" lang="rw">
          Kinyarwanda
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="en" lang="en">
          English
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="fr" lang="fr">
          Français
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
