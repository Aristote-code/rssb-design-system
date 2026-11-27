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

const EMPLOYERS = ["Umucyo Builders Ltd", "Isoko Health Centre"];

export function EmployerPortalHeader() {
  const [employer, setEmployer] = useState(EMPLOYERS[0]);
  return (
    <header className="flex w-full items-center justify-between gap-16 border-b border-default bg-surface px-16 py-8">
      <span className="text-content-bold text-primary">Employer portal</span>
      <UserChip name="Uwase Mutoni" role="Employer administrator" organisation={employer}>
        <DropdownMenuRadioGroup value={employer} onValueChange={setEmployer}>
          <DropdownMenuLabel>Employer</DropdownMenuLabel>
          {EMPLOYERS.map((e) => (
            <DropdownMenuRadioItem key={e} value={e}>
              {e}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuItem leadingIcon="setting-2">Settings</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </header>
  );
}
