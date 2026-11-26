"use client";

import * as React from "react";
import { SearchField } from "@/registry/ui/search-field";

/* lg (48): mobile screens, and a search that is the main thing on its page. */
export function SearchBranches() {
  const [searched, setSearched] = React.useState("");
  return (
    <div className="grid gap-8">
      <SearchField size="lg" label="Search RSSB branches" placeholder="District or branch name" name="q" submitLabel="Search" onSearch={setSearched} />
      <p role="status" className="text-caption-regular text-secondary">
        {searched ? `Showing branches for "${searched}"` : ""}
      </p>
    </div>
  );
}
