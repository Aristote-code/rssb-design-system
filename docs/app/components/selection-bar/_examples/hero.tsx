"use client";

import { SelectionBar } from "@/registry/ui/selection-bar";

/** Three messages ticked: the count with Clear selection, the actions, Delete last in red, then More. */
export function SelectionBarHero() {
  return (
    <SelectionBar
      position="static"
      label="Selected messages"
      count={3}
      onClear={() => {}}
      actions={[
        { id: "resend", label: "Resend", icon: "refresh" },
        { id: "message", label: "Send a message", icon: "sms" },
        { id: "export", label: "Export", icon: "export" },
        { id: "delete", label: "Delete", icon: "trash", destructive: true },
      ]}
      more={[
        { label: "Set or change", items: [{ id: "scheme", label: "Scheme", icon: "status-info" }] },
        { label: "Apply an action", items: [{ id: "print", label: "Print", icon: "printer" }] },
      ]}
    />
  );
}
