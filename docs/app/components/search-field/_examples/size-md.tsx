"use client";

import * as React from "react";
import { SearchField } from "@/registry/ui/search-field";

/* md (40), the default: page and panel searches. */
export function SearchHealthFacilities() {
  const [searched, setSearched] = React.useState("");
  return (
    <div className="grid gap-8">
      <SearchField label="Search health facilities" placeholder="Facility name or district" name="q" submitLabel="Search" onSearch={setSearched} />
      <p role="status" className="text-caption-regular text-secondary">
        {searched ? `Showing health facilities for "${searched}"` : ""}
      </p>
    </div>
  );
}
