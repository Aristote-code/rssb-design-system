"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Tag, TagGroup } from "@/registry/ui/tag";

const START = ["Status: Overdue", "District: Gasabo", "Year: 2026"];

export function ActiveFilters() {
  const [filters, setFilters] = React.useState(START);
  return (
    <div className="flex flex-wrap items-center gap-8">
      <TagGroup label="Active filters">
        {filters.map((f) => (
          <Tag key={f} onRemove={() => setFilters((all) => all.filter((x) => x !== f))}>
            {f}
          </Tag>
        ))}
      </TagGroup>
      {filters.length ? (
        <Button variant="ghost" size="sm" onClick={() => setFilters([])}>
          Clear all
        </Button>
      ) : (
        <Button variant="ghost" size="sm" onClick={() => setFilters(START)}>
          Restore filters
        </Button>
      )}
    </div>
  );
}
