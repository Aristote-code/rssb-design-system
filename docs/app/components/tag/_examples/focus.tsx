"use client";

import * as React from "react";
import { Tag, TagGroup } from "@/registry/ui/tag";

const ALL = ["Ruhango", "Muhanga", "Kamonyi", "Nyanza"];

export function FocusAfterRemove() {
  const [districts, setDistricts] = React.useState(ALL);
  return (
    <div className="grid gap-12">
      <TagGroup label="Selected districts">
        {districts.map((d) => (
          <Tag key={d} onRemove={() => setDistricts((all) => all.filter((x) => x !== d))}>
            {d}
          </Tag>
        ))}
      </TagGroup>
      <p role="status" className="text-caption-regular text-secondary">
        {districts.length} of {ALL.length} districts selected
      </p>
    </div>
  );
}
