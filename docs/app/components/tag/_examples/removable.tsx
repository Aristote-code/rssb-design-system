"use client";

import * as React from "react";
import { Tag, TagGroup } from "@/registry/ui/tag";

export function RemovableTags() {
  const [districts, setDistricts] = React.useState(["Gasabo", "Kicukiro", "Nyarugenge"]);
  return (
    <TagGroup label="Selected districts">
      {districts.map((d) => (
        <Tag key={d} onRemove={() => setDistricts((all) => all.filter((x) => x !== d))}>
          {d}
        </Tag>
      ))}
    </TagGroup>
  );
}
