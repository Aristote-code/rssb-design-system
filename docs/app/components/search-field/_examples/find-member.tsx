"use client";

import * as React from "react";
import { SearchField } from "@/registry/ui/search-field";

type Member = { id: string; name: string; employer: string };

const MEMBERS: Member[] = [
  { id: "40021734", name: "Uwase Aline", employer: "Bank of Kigali" },
  { id: "40038812", name: "Mukamana Josiane", employer: "MTN Rwanda" },
  { id: "40051290", name: "Niyonzima Eric", employer: "Inyange Industries" },
  { id: "40067145", name: "Mukamana Grace", employer: "Rwanda Revenue Authority" },
  { id: "40072268", name: "Habimana Jean Claude", employer: "Kigali City" },
];

/* A staff tool: search runs on submit (Enter or Find member). An empty search gets an error; the
   count is announced in a status region and focus stays in the box. */
export function FindMember() {
  const [error, setError] = React.useState<string | undefined>();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<Member[] | null>(null);

  function search(value: string) {
    const q = value.trim().toLowerCase();
    if (!q) {
      setError("Enter a member ID or name to search");
      setResults(null);
      return;
    }
    setError(undefined);
    setQuery(value.trim());
    setResults(MEMBERS.filter((m) => m.id.startsWith(q) || m.name.toLowerCase().includes(q)));
  }

  const status = results === null ? "" : results.length === 1 ? "1 member found" : `${results.length} members found`;

  return (
    <div className="grid gap-16">
      <SearchField
        label="Find a member"
        placeholder="Member ID or name"
        name="q"
        submitLabel="Find member"
        error={error}
        onValueChange={(value) => {
          if (error && value.trim()) setError(undefined);
        }}
        onSearch={search}
        onClear={() => setResults(null)}
      />
      <p role="status" className="text-caption-medium text-secondary">
        {status}
      </p>
      {results && results.length > 0 ? (
        <ul className="m-0 grid list-none p-0">
          {results.map((m) => (
            <li key={m.id} className="grid gap-4 border-b border-default py-12">
              <span className="text-content-accent text-primary">{m.name}</span>
              <span className="text-caption-regular text-secondary">
                Member ID {m.id} · {m.employer}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {results && results.length === 0 ? (
        <p className="text-content-regular text-primary">
          No members match &quot;{query}&quot;. Check the spelling or search by member ID.
        </p>
      ) : null}
    </div>
  );
}
