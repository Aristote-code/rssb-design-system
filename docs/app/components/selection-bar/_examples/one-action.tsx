"use client";

import { SelectionBar } from "@/registry/ui/selection-bar";

/** One row ticked and one action: no More when there is nothing more. */
export function OneAction() {
  return (
    <SelectionBar
      position="static"
      label="Selected messages"
      count={1}
      onClear={() => {}}
      actions={[{ id: "resend", label: "Resend", icon: "refresh" }]}
    />
  );
}
