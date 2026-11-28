"use client";

import * as React from "react";
import { Spinner } from "@/registry/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

// Most recent first. An array, not an object: integer-like keys would be sorted ascending.
const STATEMENTS: [string, string][] = [
  ["2026", "RWF 1,284,000 from January to November."],
  ["2025", "RWF 1,392,000 from January to December."],
  ["2024", "RWF 1,296,000 from January to December."],
];

export function StatementLoader() {
  const [year, setYear] = React.useState("2026");
  const [loading, setLoading] = React.useState(false);
  const choose = (next: string) => {
    setYear(next);
    setLoading(true);
    window.setTimeout(() => setLoading(false), 600); // the statement is fetched when its tab is chosen
  };
  return (
    <Tabs value={year} onValueChange={choose} activation="manual">
      <TabsList aria-label="Contribution statement">
        {STATEMENTS.map(([y]) => (
          <TabsTrigger key={y} value={y}>
            {y}
          </TabsTrigger>
        ))}
      </TabsList>
      {STATEMENTS.map(([y, text]) => (
        <TabsContent key={y} value={y} aria-busy={loading || undefined}>
          {loading ? <Spinner size={20} label="Loading the statement" /> : <p className="m-0 text-secondary">{text}</p>}
        </TabsContent>
      ))}
    </Tabs>
  );
}
