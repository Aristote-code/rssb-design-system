"use client";

import * as React from "react";
import { SearchField } from "@/registry/ui/search-field";

/* sm (36): a pointer-first desktop toolbar. The submit Button takes the same size. */
export function SearchReceipts() {
  const [searched, setSearched] = React.useState("");
  return (
    <div className="grid gap-8">
      <SearchField size="sm" label="Search receipts" placeholder="Receipt number" name="q" submitLabel="Search" submitVariant="outline" onSearch={setSearched} />
      <p role="status" className="text-caption-regular text-secondary">
        {searched ? `Showing receipts for "${searched}"` : ""}
      </p>
    </div>
  );
}
