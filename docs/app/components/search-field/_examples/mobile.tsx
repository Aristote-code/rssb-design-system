"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { SearchField } from "@/registry/ui/search-field";

type Contribution = { month: string; employer: string; amount: string };

const CONTRIBUTIONS: Contribution[] = [
  { month: "October 2026", employer: "Bank of Kigali", amount: "42,000" },
  { month: "September 2026", employer: "Bank of Kigali", amount: "42,000" },
  { month: "August 2026", employer: "Bank of Kigali", amount: "40,500" },
  { month: "July 2026", employer: "MTN Rwanda", amount: "38,250" },
];

/* On a phone: a Search button opens the search across the full width (lg), with Cancel beside it
   at the same size. Cancel closes it and puts focus back on the button that opened it. */
export function SearchContributionsOnMobile() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const input = React.useRef<HTMLInputElement>(null);
  const opener = React.useRef<HTMLButtonElement>(null);
  const q = query.trim().toLowerCase();
  const shown = q ? CONTRIBUTIONS.filter((c) => `${c.month} ${c.employer}`.toLowerCase().includes(q)) : CONTRIBUTIONS;

  React.useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  return (
    <div className="grid gap-16">
      {open ? (
        <div className="flex items-center gap-8">
          <SearchField
            ref={input}
            size="lg"
            label="Search your contributions"
            placeholder="Month or employer"
            name="q"
            value={query}
            onValueChange={setQuery}
            className="min-w-0 flex-1"
          />
          <Button
            size="lg"
            variant="ghost"
            onClick={() => {
              setQuery("");
              setOpen(false);
              requestAnimationFrame(() => opener.current?.focus());
            }}
          >
            Cancel
          </Button>
        </div>
      ) : (
        <div className="flex">
          <Button ref={opener} size="lg" variant="outline" leadingIcon="search-normal" className="w-full" onClick={() => setOpen(true)}>
            Search contributions
          </Button>
        </div>
      )}
      <p role="status" className="text-caption-medium text-secondary">
        {q ? (shown.length === 1 ? "1 month found" : `${shown.length} months found`) : ""}
      </p>
      <ul className="m-0 grid list-none p-0">
        {shown.map((c) => (
          <li key={c.month} className="flex items-baseline justify-between gap-8 border-b border-default py-12">
            <span className="grid gap-4">
              <span className="text-content-accent text-primary">{c.month}</span>
              <span className="text-caption-regular text-secondary">{c.employer}</span>
            </span>
            <span className="text-content-regular text-primary">{c.amount} RWF</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
