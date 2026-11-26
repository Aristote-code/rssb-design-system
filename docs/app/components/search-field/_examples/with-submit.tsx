"use client";

import * as React from "react";
import { SearchField } from "@/registry/ui/search-field";

/* A search that runs on submit: Enter in the box, or the Search button beside it. */
export function SearchEmployersByTin() {
  const [searched, setSearched] = React.useState("");
  return (
    <div className="grid gap-8">
      <SearchField
        label="Search employers by TIN"
        placeholder="9-digit TIN"
        name="tin"
        inputMode="numeric"
        submitLabel="Search"
        onSearch={(value) => setSearched(value.trim())}
      />
      <p role="status" className="text-caption-regular text-secondary">
        {searched ? `Searching for the employer with TIN ${searched}` : ""}
      </p>
    </div>
  );
}
