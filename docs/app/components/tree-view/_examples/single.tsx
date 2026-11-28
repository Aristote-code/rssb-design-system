"use client";
import { TreeView } from "@/registry/ui/tree-view";
import { rwandaAreas } from "./rwanda-areas";

/* selectionMode="single": one area chosen, as the branch a member's file belongs to. */
export function Single() {
  return (
    <div className="rounded-lg border border-default bg-surface p-8">
      <TreeView
        label="Branch"
        items={rwandaAreas}
        selectionMode="single"
        defaultSelected={["kigali/kicukiro"]}
        defaultExpanded={["kigali"]}
      />
    </div>
  );
}
