"use client";

import * as React from "react";
import { SearchField } from "@/registry/ui/search-field";

type Claim = { number: string; member: string; kind: string; amount: number; status: "Paid" | "In review" | "Needs documents" };

const CLAIMS: Claim[] = [
  { number: "CLM-2026-01842", member: "Uwase Aline", kind: "Maternity leave", amount: 412000, status: "Paid" },
  { number: "CLM-2026-01907", member: "Niyonzima Eric", kind: "Occupational hazard", amount: 1250000, status: "In review" },
  { number: "CLM-2026-02011", member: "Mukamana Grace", kind: "Pension", amount: 186500, status: "Needs documents" },
  { number: "CLM-2026-02036", member: "Habimana Jean Claude", kind: "Medical", amount: 74300, status: "Paid" },
  { number: "CLM-2026-02118", member: "Mukamana Josiane", kind: "Maternity leave", amount: 398000, status: "In review" },
];

/* 412000 -> "412,000": the same on the server and in every browser. */
const rwf = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/* The status updates 300 ms after typing stops, so a screen reader hears one count, not one per key. */
function useSettled<T>(value: T, delay = 300) {
  const [settled, setSettled] = React.useState(value);
  React.useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}

/* A live search: the list filters as people type; there is no button. */
export function SearchClaims() {
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();
  const shown = q ? CLAIMS.filter((c) => c.number.toLowerCase().includes(q) || c.member.toLowerCase().includes(q)) : CLAIMS;
  const count = useSettled(q ? `${shown.length} of ${CLAIMS.length} claims match "${query.trim()}"` : `${CLAIMS.length} claims`);

  return (
    <div className="grid gap-16">
      <SearchField label="Search claims" placeholder="Claim number or member name" name="q" value={query} onValueChange={setQuery} />
      <p role="status" className="text-caption-medium text-secondary">
        {count}
      </p>
      <ul className="m-0 grid list-none p-0">
        {shown.map((c) => (
          <li key={c.number} className="flex flex-wrap items-baseline justify-between gap-8 border-b border-default py-12">
            <span className="grid gap-4">
              <span className="text-content-accent text-primary">
                {c.member}, {c.kind.toLowerCase()}
              </span>
              <span className="text-caption-regular text-secondary">
                {c.number} · {c.status}
              </span>
            </span>
            <span className="text-content-regular text-primary">{rwf(c.amount)} RWF</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
