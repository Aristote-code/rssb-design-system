"use client";

import * as React from "react";
import { Select, SelectItem } from "@/registry/ui/select";
import { Tag, TagGroup } from "@/registry/ui/tag";

const DISTRICTS = ["Gasabo", "Kicukiro", "Nyarugenge", "Bugesera", "Rwamagana"];

export function BranchDistricts() {
  const [chosen, setChosen] = React.useState(["Gasabo", "Kicukiro"]);
  const left = DISTRICTS.filter((d) => !chosen.includes(d));
  return (
    <div className="grid gap-12">
      <Select
        label="Districts the branch serves"
        hint="Add each district, one at a time"
        hideNecessity
        placeholder="Select a district"
        value=""
        onValueChange={(next) => next && setChosen((all) => [...all, next])}
      >
        {left.map((d) => (
          <SelectItem key={d} value={d}>
            {d}
          </SelectItem>
        ))}
      </Select>
      <TagGroup label="Chosen districts">
        {chosen.map((d) => (
          <Tag key={d} onRemove={() => setChosen((all) => all.filter((x) => x !== d))}>
            {d}
          </Tag>
        ))}
      </TagGroup>
    </div>
  );
}
