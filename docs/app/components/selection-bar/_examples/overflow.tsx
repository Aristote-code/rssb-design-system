"use client";

import { SelectionBar } from "@/registry/ui/selection-bar";

/** Six actions: the first four show, the rest go into More; Delete, always last, goes into More first. */
export function SixActions() {
  return (
    <SelectionBar
      position="static"
      label="Selected claims"
      count={12}
      onClear={() => {}}
      actions={[
        { id: "assign", label: "Assign", icon: "user-add" },
        { id: "approve", label: "Approve", icon: "tick-circle" },
        { id: "changes", label: "Ask for changes", icon: "message-text" },
        { id: "download", label: "Download", icon: "document-download" },
        { id: "print", label: "Print", icon: "printer" },
        { id: "delete", label: "Delete", icon: "trash", destructive: true },
      ]}
    />
  );
}
