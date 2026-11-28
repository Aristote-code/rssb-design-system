"use client";

import { useState } from "react";
import { CommandMenu, CommandMenuEmpty, CommandMenuGroup, CommandMenuItem } from "@/registry/ui/command-menu";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import type { IconName } from "@/registry/ui/icon";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

type Result = { label: string; description?: string; icon: IconName };
const GROUPS: { heading: string; results: Result[] }[] = [
  {
    heading: "Cases",
    results: [
      { label: "OH-2026-0187", description: "Fall from scaffolding · Waiting for documents", icon: "receipt-text" },
      { label: "OH-2026-0172", description: "Hand injury · Under review", icon: "receipt-text" },
    ],
  },
  {
    heading: "Members",
    results: [
      { label: "Uwase Mutoni", description: "RSSB-1048 2291 · ID 1 1990 8 0012345 6 78", icon: "user" },
      { label: "Mugisha Eric", description: "RSSB-2231 0098 · ID 1 1987 8 0034567 1 22", icon: "user" },
    ],
  },
  {
    heading: "Pages",
    results: [
      { label: "My queue", icon: "task-square" },
      { label: "Reports", icon: "chart" },
    ],
  },
];

export function WithSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const groups = GROUPS.map((g) => ({ ...g, results: g.results.filter((r) => `${r.label} ${r.description ?? ""}`.toLowerCase().includes(q)) })).filter((g) => g.results.length);

  return (
    <div className="flex w-full flex-col gap-8">
      <TopBar search={<TopBarSearchTrigger label="Search by case ID, name or ID number" onClick={() => setOpen(true)} />}>
        <TopBarNotifications />
        <UserChip name="Mugisha Patrick" role="OH processing officer" organisation="RSSB">
          <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
        </UserChip>
      </TopBar>
      {/* The trigger opens the Command menu, on click and with ⌘K / Ctrl K. */}
      <CommandMenu
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
        label="Search by case ID, name or ID number"
        query={query}
        onQueryChange={setQuery}
      >
        {groups.length ? (
          groups.map((g) => (
            <CommandMenuGroup key={g.heading} heading={g.heading}>
              {g.results.map((r) => (
                <CommandMenuItem key={r.label} icon={r.icon} description={r.description} onSelect={() => setOpened(r.label)}>
                  {r.label}
                </CommandMenuItem>
              ))}
            </CommandMenuGroup>
          ))
        ) : (
          <CommandMenuEmpty query={query} />
        )}
      </CommandMenu>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {opened ? `Opened ${opened}.` : "Click the search or press ⌘K / Ctrl K."}
      </p>
    </div>
  );
}
