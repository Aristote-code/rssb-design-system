"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Tag, TagGroup } from "@/registry/ui/tag";

const START = ["Contract: Permanent", "Department: Finance", "Joined: 2026"];

export function EmployeeListFilters() {
  const [filters, setFilters] = React.useState(START);
  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-center gap-8">
        <TagGroup label="Active filters">
          {filters.map((f) => (
            <Tag key={f} size="sm" onRemove={() => setFilters((all) => all.filter((x) => x !== f))}>
              {f}
            </Tag>
          ))}
        </TagGroup>
        {filters.length ? (
          <Button variant="link" size="sm" onClick={() => setFilters([])}>
            Clear all
          </Button>
        ) : null}
      </div>
      <p role="status" className="text-caption-regular text-secondary">
        {filters.length ? "12 of 48 employees" : "48 employees"}
      </p>
    </div>
  );
}
