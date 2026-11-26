"use client";

import * as React from "react";
import { SearchField } from "@/registry/ui/search-field";

/* Clear and Escape both empty the box and leave focus in it; onClear runs after either. */
export function SearchSectors() {
  const [value, setValue] = React.useState("Kicukiro");
  const [cleared, setCleared] = React.useState(false);
  return (
    <div className="grid gap-8">
      <SearchField
        label="Search sectors"
        placeholder="Sector or district"
        name="q"
        value={value}
        onValueChange={(next) => {
          setValue(next);
          if (next) setCleared(false);
        }}
        onClear={() => setCleared(true)}
      />
      <p role="status" className="text-caption-regular text-secondary">
        {cleared ? "Search cleared: showing all sectors" : ""}
      </p>
    </div>
  );
}
