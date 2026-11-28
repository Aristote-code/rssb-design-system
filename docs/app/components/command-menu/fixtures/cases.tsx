"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { CommandMenu, CommandMenuEmpty, CommandMenuGroup, CommandMenuItem } from "@/registry/ui/command-menu";

const PAGES = ["Dashboard", "Contributions", "Claims", "Dependants", "Statements"];
const MEMBERS = ["Uwase Mutoni", "Mugisha Eric", "Ingabire Aline"];
const MANY = Array.from({ length: 30 }, (_, i) => `Claim CL-2026-${String(400 + i).padStart(4, "0")}`);

function Case({ id, label, loading, many, startQuery = "" }: { id: string; label: string; loading?: boolean; many?: boolean; startQuery?: string }) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState(startQuery);
  const [chosen, setChosen] = React.useState("");
  const q = query.trim().toLowerCase();
  const pages = PAGES.filter((p) => p.toLowerCase().includes(q));
  const members = MEMBERS.filter((m) => m.toLowerCase().includes(q));
  const claims = many ? MANY.filter((c) => c.toLowerCase().includes(q)) : [];
  return (
    <div data-case={id} className="flex items-center gap-12">
      <Button variant="outline" data-testid={id} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <span data-testid={`${id}-chosen`} className="text-caption-regular text-secondary">
        {chosen}
      </span>
      <CommandMenu
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery(startQuery);
        }}
        label="Search members, claims and pages"
        query={query}
        onQueryChange={setQuery}
        loading={loading}
      >
        <CommandMenuGroup heading="Pages">
          {pages.map((p) => (
            <CommandMenuItem key={p} icon="document-text" onSelect={() => setChosen(p)} shortcut={p === "Claims" ? ["G", "C"] : undefined}>
              {p}
            </CommandMenuItem>
          ))}
        </CommandMenuGroup>
        <CommandMenuGroup heading="Members">
          {members.map((m) => (
            <CommandMenuItem key={m} icon="user" description="RSSB-1048 2291" disabled={m === "Mugisha Eric"} onSelect={() => setChosen(m)}>
              {m}
            </CommandMenuItem>
          ))}
        </CommandMenuGroup>
        <CommandMenuGroup heading="Claims">
          {claims.map((c) => (
            <CommandMenuItem key={c} icon="receipt-text" onSelect={() => setChosen(c)}>
              {c}
            </CommandMenuItem>
          ))}
        </CommandMenuGroup>
        {!pages.length && !members.length && !claims.length ? <CommandMenuEmpty query={query} /> : null}
      </CommandMenu>
    </div>
  );
}

export function CommandMenuCases() {
  return (
    <>
      <Case id="default" label="Open default" />
      <Case id="loading" label="Open loading" loading />
      <Case id="many" label="Open many results" many />
      <Case id="empty" label="Open no results" startQuery="zzzz" />
    </>
  );
}
