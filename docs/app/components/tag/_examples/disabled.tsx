"use client";

import { Tag, TagGroup } from "@/registry/ui/tag";

export function DisabledTags() {
  return (
    <TagGroup label="Filters, locked while the report runs">
      <Tag disabled onRemove={() => {}}>
        Year: 2026
      </Tag>
      <Tag disabled defaultSelected onSelectedChange={() => {}}>
        Paid
      </Tag>
      <Tag disabled onSelectedChange={() => {}}>
        Overdue
      </Tag>
    </TagGroup>
  );
}
