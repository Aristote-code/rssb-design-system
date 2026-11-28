"use client";

import { Tag, TagGroup } from "@/registry/ui/tag";

export function SmallTags() {
  return (
    <TagGroup label="Small tags">
      <Tag size="sm" onRemove={() => {}}>
        Gasabo
      </Tag>
      <Tag size="sm" defaultSelected onSelectedChange={() => {}}>
        Paid
      </Tag>
      <Tag size="sm" onSelectedChange={() => {}}>
        Overdue
      </Tag>
    </TagGroup>
  );
}
