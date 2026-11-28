"use client";
import { TreeView, type TreeItem } from "@/registry/ui/tree-view";

const branches: TreeItem[] = [
  {
    id: "hq",
    label: "Umucyo Ltd, head office",
    description: "Kigali, 214 employees",
    icon: "building",
    children: [
      {
        id: "musanze",
        label: "Musanze branch",
        description: "38 employees",
        icon: "buildings",
      },
      {
        id: "huye",
        label: "Huye branch",
        description: "52 employees",
        icon: "buildings",
      },
      {
        id: "rubavu",
        label: "Rubavu branch",
        description: "Closed in 2025",
        icon: "buildings",
        disabled: true,
      },
    ],
  },
];

/* Employer: choose the branches a contribution declaration covers. A closed branch is disabled. */
export function EmployerBranches() {
  return (
    <div className="rounded-lg border border-default bg-surface p-8">
      <TreeView
        label="Branches in this declaration"
        items={branches}
        selectionMode="multiple"
        defaultExpanded={["hq"]}
        defaultSelected={["musanze"]}
      />
    </div>
  );
}
