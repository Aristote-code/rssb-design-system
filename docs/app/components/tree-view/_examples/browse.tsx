"use client";
import { TreeView, type TreeItem } from "@/registry/ui/tree-view";

const folders: TreeItem[] = [
  {
    id: "claim",
    label: "Claim CLM-2026-04811",
    icon: "folder-open",
    children: [
      {
        id: "medical",
        label: "Medical reports",
        icon: "folder",
        children: [
          {
            id: "m1",
            label: "kibagabaga-discharge.pdf",
            icon: "document-text",
          },
          { id: "m2", label: "x-ray-left-arm.jpg", icon: "gallery" },
        ],
      },
      {
        id: "employer",
        label: "Employer documents",
        icon: "folder",
        children: [
          { id: "e1", label: "accident-report.pdf", icon: "document-text" },
        ],
      },
      { id: "decision", label: "Decision letter.pdf", icon: "document-text" },
    ],
  },
];

/* selectionMode="none": open and close only, to browse a claim's documents. */
export function Browse() {
  return (
    <div className="rounded-lg border border-default bg-surface p-8">
      <TreeView
        label="Claim documents"
        items={folders}
        defaultExpanded={["claim", "medical"]}
      />
    </div>
  );
}
