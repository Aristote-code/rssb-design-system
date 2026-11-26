"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { SearchField } from "@/registry/ui/search-field";

const MEMBERS = ["Mukamana Josiane", "Mukamana Grace", "Uwase Aline", "Niyonzima Eric"];

/* No results is not an error: say what was searched, suggest what to try, and offer a way back. */
export function NoMembersFound() {
  const [query, setQuery] = React.useState("Mukamanaa");
  const input = React.useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const matches = q ? MEMBERS.filter((m) => m.toLowerCase().includes(q)) : MEMBERS;

  return (
    <div className="grid gap-16">
      <SearchField ref={input} label="Search members by name" placeholder="Member ID or name" name="q" value={query} onValueChange={setQuery} />
      <div role="status" className="grid gap-4">
        {matches.length === 0 ? (
          <>
            <p className="text-content-accent text-primary">No members match &quot;{query.trim()}&quot;</p>
            <p className="text-caption-regular text-secondary">Check the spelling or search by member ID.</p>
          </>
        ) : (
          <p className="text-caption-medium text-secondary">{matches.length === 1 ? "1 member found" : `${matches.length} members found`}</p>
        )}
      </div>
      {matches.length === 0 ? (
        <div className="flex">
          <Button
            variant="tertiary"
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
          >
            Clear search
          </Button>
        </div>
      ) : (
        <ul className="m-0 grid list-none p-0">
          {matches.map((m) => (
            <li key={m} className="border-b border-default py-12 text-content-regular text-primary">
              {m}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
