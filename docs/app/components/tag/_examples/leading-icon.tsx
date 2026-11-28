"use client";

import { Tag, TagGroup } from "@/registry/ui/tag";

export function TagsWithIcons() {
  return (
    <TagGroup label="Active filters">
      <Tag leadingIcon="calendar" onRemove={() => {}}>
        Oct to Dec 2026
      </Tag>
      <Tag leadingIcon="location" onRemove={() => {}}>
        Gasabo
      </Tag>
      <Tag leadingIcon="building" onRemove={() => {}}>
        Private sector
      </Tag>
    </TagGroup>
  );
}
