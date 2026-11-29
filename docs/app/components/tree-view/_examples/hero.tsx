"use client";
import * as React from "react";
import { ScrollArea } from "@/registry/ui/scroll-area";
import { TreeView } from "@/registry/ui/tree-view";
import { rwandaAreas } from "./rwanda-areas";

/* A claims officer picks the areas a report covers: tick a district and every sector in it is ticked. */
export function ReportAreas() {
  const [selected, setSelected] = React.useState<string[]>([
    "kigali/gasabo/Kacyiru",
    "kigali/gasabo/Kacyiru/Kamatamu",
    "kigali/gasabo/Kacyiru/Kamutwa",
    "kigali/gasabo/Kacyiru/Kibaza",
  ]);
  return (
    <div className="rounded-lg border border-default">
      <ScrollArea aria-label="Areas covered by the report" className="max-h-dialog-max-height">
        <div className="p-8">
          <TreeView
            label="Areas covered by the report"
            items={rwandaAreas}
            selectionMode="multiple"
            selected={selected}
            onSelectedChange={setSelected}
            defaultExpanded={["kigali", "kigali/gasabo", "kigali/gasabo/Kacyiru"]}
          />
        </div>
      </ScrollArea>
    </div>
  );
}
