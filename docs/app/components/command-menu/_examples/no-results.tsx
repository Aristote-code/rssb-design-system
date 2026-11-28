"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { CommandMenu, CommandMenuEmpty, CommandMenuGroup, CommandMenuItem } from "@/registry/ui/command-menu";

const PAGES = ["Contributions", "Claims", "Statements", "Dependants"];

export function NoResults() {
  const [open, setOpen] = React.useState(false);
  // Opens on a query nothing matches, to show the empty state.
  const [query, setQuery] = React.useState("Mukamana Odette");
  const found = PAGES.filter((p) => p.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <Button variant="outline" leadingIcon="search-normal" onClick={() => setOpen(true)}>
        Search with no results
      </Button>
      <CommandMenu
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("Mukamana Odette");
        }}
        label="Search pages"
        query={query}
        onQueryChange={setQuery}
      >
        {found.length ? (
          <CommandMenuGroup heading="Pages">
            {found.map((p) => (
              <CommandMenuItem key={p} icon="document-text">
                {p}
              </CommandMenuItem>
            ))}
          </CommandMenuGroup>
        ) : (
          <CommandMenuEmpty query={query} description="Check the spelling, or search by member ID. Members you do not manage do not show." />
        )}
      </CommandMenu>
    </>
  );
}
