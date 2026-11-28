"use client";

import { Tag, TagGroup } from "@/registry/ui/tag";

export function MediumTags() {
  return (
    <TagGroup label="Medium tags">
      <Tag onRemove={() => {}}>Gasabo</Tag>
      <Tag defaultSelected onSelectedChange={() => {}}>
        Paid
      </Tag>
      <Tag onSelectedChange={() => {}}>Overdue</Tag>
    </TagGroup>
  );
}
