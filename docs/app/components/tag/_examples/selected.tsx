"use client";

import { Tag, TagGroup } from "@/registry/ui/tag";

export function SelectedAndNot() {
  return (
    <TagGroup label="Contribution years">
      <Tag defaultSelected onSelectedChange={() => {}}>
        2026
      </Tag>
      <Tag defaultSelected={false} onSelectedChange={() => {}}>
        2025
      </Tag>
    </TagGroup>
  );
}
