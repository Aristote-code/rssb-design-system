"use client";
import { TreeView, type TreeItem } from "@/registry/ui/tree-view";

const items: TreeItem[] = [
  {
    id: "east",
    label: "Eastern Province",
    children: [
      { id: "bugesera", label: "Bugesera" },
      { id: "gatsibo", label: "Gatsibo" },
    ],
  },
];

/* sm 36 rows for a dense desktop panel, md 40 (default). */
export function Sizes() {
  return (
    <div className="grid gap-32 sm:grid-cols-2">
      <div className="rounded-lg border border-default bg-surface p-8">
        <TreeView
          label="Small"
          size="sm"
          items={items}
          selectionMode="multiple"
          defaultExpanded={["east"]}
          defaultSelected={["bugesera"]}
        />
      </div>
      <div className="rounded-lg border border-default bg-surface p-8">
        <TreeView
          label="Medium"
          items={items}
          selectionMode="multiple"
          defaultExpanded={["east"]}
          defaultSelected={["bugesera"]}
        />
      </div>
    </div>
  );
}
