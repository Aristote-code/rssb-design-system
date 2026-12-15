"use client";

import { SelectionBar } from "@/registry/ui/selection-bar";

/** On a phone's width the actions that do not fit go into More, from the end. */
export function NarrowBar() {
  return (
    <SelectionBar
      position="static"
      label="Selected employees"
      count={2}
      onClear={() => {}}
      actions={[
        { id: "declare", label: "Declare", icon: "document-text" },
        { id: "export", label: "Export", icon: "export" },
        { id: "left", label: "Mark as left", icon: "user-remove", destructive: true },
      ]}
    />
  );
}
