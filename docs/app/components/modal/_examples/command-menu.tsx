"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { CommandMenu, CommandMenuEmpty, CommandMenuGroup, CommandMenuItem } from "@/registry/ui/command-menu";

const PAGES = [
  { label: "Contributions", icon: "money" },
  { label: "Claims", icon: "receipt-text" },
  { label: "Statements", icon: "document-text" },
] as const;
const ACTIONS = [
  { label: "Submit a claim", icon: "receipt-add", shortcut: ["C"] },
  { label: "Pay a contribution", icon: "wallet-money", shortcut: ["P"] },
] as const;

export function QuickSearch() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const match = (label: string) => label.toLowerCase().includes(query.trim().toLowerCase());
  const pages = PAGES.filter((p) => match(p.label));
  const actions = ACTIONS.filter((a) => match(a.label));

  return (
    <>
      <Button variant="outline" leadingIcon="search-normal" onClick={() => setOpen(true)}>
        Search
      </Button>
      <CommandMenu
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
        label="Search pages and actions"
        query={query}
        onQueryChange={setQuery}
      >
        <CommandMenuGroup heading="Pages">
          {pages.map((p) => (
            <CommandMenuItem key={p.label} icon={p.icon}>
              {p.label}
            </CommandMenuItem>
          ))}
        </CommandMenuGroup>
        <CommandMenuGroup heading="Actions">
          {actions.map((a) => (
            <CommandMenuItem key={a.label} icon={a.icon} shortcut={[...a.shortcut]}>
              {a.label}
            </CommandMenuItem>
          ))}
        </CommandMenuGroup>
        {!pages.length && !actions.length ? <CommandMenuEmpty query={query} /> : null}
      </CommandMenu>
    </>
  );
}
