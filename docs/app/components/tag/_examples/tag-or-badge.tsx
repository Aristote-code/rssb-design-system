"use client";

import * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Tag, TagGroup } from "@/registry/ui/tag";

export function TagOrBadge() {
  const [on, setOn] = React.useState(true);
  return (
    <div className="grid gap-16">
      <TagGroup label="Filter contributions">
        <Tag selected={on} onSelectedChange={setOn}>
          Overdue
        </Tag>
      </TagGroup>
      <p className="flex flex-wrap items-center gap-8 text-content-regular text-primary">
        September 2026 · RWF 1,204,500 <Badge variant="error">Overdue</Badge>
      </p>
    </div>
  );
}
