"use client";

import * as React from "react";
import { CommandMenu, CommandMenuEmpty, CommandMenuGroup, CommandMenuItem } from "@/registry/ui/command-menu";
import type { IconName } from "@/registry/ui/icon";
import { TopBarSearchTrigger } from "@/registry/ui/top-bar";

type Result = { id: string; label: string; description?: string; icon: IconName; shortcut?: string[] };

const RECENT: Result[] = [
  { id: "r-claim", label: "CL-2026-0412", description: "Claim", icon: "clock" },
  { id: "r-member", label: "Uwase Mutoni", description: "Member", icon: "clock" },
];
const GROUPS: { heading: string; results: Result[] }[] = [
  {
    heading: "Pages",
    results: [
      { id: "p-home", label: "Dashboard", icon: "home" },
      { id: "p-contributions", label: "Contributions", icon: "money" },
      { id: "p-claims", label: "Claims", icon: "receipt-text" },
      { id: "p-dependants", label: "Dependants", icon: "profile-2user" },
      { id: "p-statements", label: "Statements", icon: "document-text" },
    ],
  },
  {
    heading: "Members",
    results: [
      { id: "m-uwase", label: "Uwase Mutoni", description: "RSSB-1048 2291 · Kigali Heights Ltd", icon: "user" },
      { id: "m-mugisha", label: "Mugisha Eric", description: "RSSB-2231 0098 · Umucyo Builders Ltd", icon: "user" },
      { id: "m-ingabire", label: "Ingabire Aline", description: "RSSB-3310 4417 · Self-employed", icon: "user" },
    ],
  },
  {
    heading: "Claims",
    results: [
      { id: "c-0412", label: "CL-2026-0412", description: "Medical refund · Under review", icon: "receipt-text" },
      { id: "c-0398", label: "CL-2026-0398", description: "Maternity leave · Paid", icon: "receipt-text" },
      { id: "c-0187", label: "OH-2026-0187", description: "Occupational hazard · Waiting for documents", icon: "receipt-text" },
    ],
  },
  {
    heading: "Actions",
    results: [
      { id: "a-claim", label: "Submit a claim", icon: "receipt-add", shortcut: ["C"] },
      { id: "a-pay", label: "Pay a contribution", icon: "wallet-money", shortcut: ["P"] },
      { id: "a-dependant", label: "Add a dependant", icon: "user-add", shortcut: ["D"] },
    ],
  },
];

/** shortcut: the ⌘K letter; false where another search on the screen already has it. */
export function SearchRssb({ shortcut = "k" }: { shortcut?: string | false }) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [opened, setOpened] = React.useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const groups = q
    ? GROUPS.map((g) => ({ ...g, results: g.results.filter((r) => `${r.label} ${r.description ?? ""}`.toLowerCase().includes(q)) })).filter((g) => g.results.length)
    : [{ heading: "Recent searches", results: RECENT }, GROUPS[0], GROUPS[3]];

  return (
    <div className="flex w-full flex-col items-center gap-12">
      <TopBarSearchTrigger label="Search members, claims and pages" shortcut={shortcut} onClick={() => setOpen(true)} />
      <CommandMenu
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
        label="Search members, claims and pages"
        query={query}
        onQueryChange={setQuery}
      >
        {groups.length ? (
          groups.map((g) => (
            <CommandMenuGroup key={g.heading} heading={g.heading}>
              {g.results.map((r) => (
                <CommandMenuItem key={r.id} icon={r.icon} description={r.description} shortcut={r.shortcut} onSelect={() => setOpened(r.label)}>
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
        {opened ? `Opened ${opened}.` : ""}
      </p>
    </div>
  );
}
