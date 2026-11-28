"use client";

import { TagInput } from "@/registry/ui/tag-input";

export function TagInputSizes() {
  return (
    <div className="grid gap-24">
      <TagInput size="sm" label="Keywords (sm, 36)" hideNecessity defaultValue={["pension"]} />
      <TagInput size="md" label="Keywords (md, 40)" hideNecessity defaultValue={["pension"]} />
      <TagInput size="lg" label="Keywords (lg, 48)" hideNecessity defaultValue={["pension"]} />
    </div>
  );
}
