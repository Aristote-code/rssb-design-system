"use client";
import { NoResultsIllustration } from "@/registry/illustrations";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { SearchField } from "@/registry/ui/search-field";

const MEMBERS = [
  { id: "1001 2345 6789", name: "Aline Mukamana" },
  { id: "1001 2345 7012", name: "Eric Habimana" },
  { id: "1001 2345 7120", name: "Grace Uwase" },
  { id: "1001 2345 7344", name: "Jean Bosco Niyonzima" },
];

export function MemberSearch() {
  const [query, setQuery] = React.useState("Mukamanaa");
  const [announced, setAnnounced] = React.useState("");
  const searchRef = React.useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const found = MEMBERS.filter((m) => m.name.toLowerCase().includes(q) || m.id.replace(/\s/g, "").includes(q.replace(/\s/g, "")));

  // The count is announced 300 ms after typing stops; the empty state's title is the message.
  React.useEffect(() => {
    const timer = setTimeout(() => setAnnounced(found.length === 0 ? `No members match “${query.trim()}”` : found.length === 1 ? "1 member" : `${found.length} members`), 300);
    return () => clearTimeout(timer);
  }, [found.length, query]);

  function clearSearch() {
    setQuery("");
    searchRef.current?.focus();
  }

  return (
    <div className="grid gap-16">
      <SearchField ref={searchRef} label="Search members" placeholder="Member ID or name" value={query} onValueChange={setQuery} />
      <p role="status" className="sr-only">
        {announced}
      </p>
      {found.length > 0 ? (
        <ul className="grid">
          {found.map((m) => (
            <li key={m.id} className="grid border-b border-default py-12">
              <span className="text-content-accent text-primary">{m.name}</span>
              <span className="text-caption-regular text-secondary">Member ID {m.id}</span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState media={<NoResultsIllustration />}
          size="sm"
          variant="no-results"
          title={`No members match “${query.trim()}”`}
          description="Check the spelling, or search by member ID."
          actions={
            <Button variant="secondary" onClick={clearSearch}>
              Clear search
            </Button>
          }
        />
      )}
    </div>
  );
}
