"use client";

import * as React from "react";
import { Tag, TagGroup } from "@/registry/ui/tag";

export function CoveredDependants() {
  const [people, setPeople] = React.useState(["Uwase Diane (spouse)", "Ishimwe Eric (child)", "Ineza Grace (child)"]);
  return (
    <div className="grid gap-8">
      <p className="text-caption-medium text-primary">Covered by this claim</p>
      <TagGroup label="Dependants covered by this claim">
        {people.map((p) => (
          <Tag key={p} leadingIcon="user" onRemove={() => setPeople((all) => all.filter((x) => x !== p))} text={{ remove: () => `Remove ${p.split(" (")[0]}` }}>
            {p}
          </Tag>
        ))}
      </TagGroup>
    </div>
  );
}
