"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { CommandMenu, CommandMenuEmpty, CommandMenuGroup, CommandMenuItem } from "@/registry/ui/command-menu";

const MEMBERS = [
  { id: "RSSB-1048 2291", name: "Uwase Mutoni" },
  { id: "RSSB-2231 0098", name: "Mugisha Eric" },
  { id: "RSSB-3310 4417", name: "Ingabire Aline" },
  { id: "RSSB-4120 7781", name: "Uwimana Claudine" },
  { id: "RSSB-5521 0032", name: "Habimana Jean" },
];

// Stands in for the server: answers after 800 ms.
function searchMembers(q: string): Promise<typeof MEMBERS> {
  const t = q.trim().toLowerCase();
  return new Promise((resolve) => window.setTimeout(() => resolve(MEMBERS.filter((m) => `${m.name} ${m.id}`.toLowerCase().includes(t))), 800));
}

export function SearchMembersServer() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState(MEMBERS.slice(0, 3));
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!query.trim()) return setResults(MEMBERS.slice(0, 3));
    let current = true;
    setLoading(true);
    searchMembers(query).then((found) => {
      if (!current) return;
      setResults(found);
      setLoading(false);
    });
    return () => {
      current = false;
    };
  }, [query]);

  return (
    <>
      <Button variant="outline" leadingIcon="search-normal" onClick={() => setOpen(true)}>
        Search members
      </Button>
      <CommandMenu
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
        label="Search members by name or member ID"
        query={query}
        onQueryChange={setQuery}
        loading={loading}
      >
        {results.length ? (
          <CommandMenuGroup heading={query.trim() ? "Members" : "Recently viewed"}>
            {results.map((m) => (
              <CommandMenuItem key={m.id} icon="user" description={m.id}>
                {m.name}
              </CommandMenuItem>
            ))}
          </CommandMenuGroup>
        ) : loading ? null : (
          <CommandMenuEmpty query={query} />
        )}
      </CommandMenu>
    </>
  );
}
