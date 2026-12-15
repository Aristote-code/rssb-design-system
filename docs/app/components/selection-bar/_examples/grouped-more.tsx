"use client";

import { SelectionBar } from "@/registry/ui/selection-bar";

/** Two cases ticked. More opens above the bar: what to set or change, then other actions, each under its label. */
export function GroupedMore() {
  return (
    <SelectionBar
      position="static"
      label="Selected cases"
      count={2}
      onClear={() => {}}
      actions={[
        { id: "assign", label: "Assign to me", icon: "user-add" },
        { id: "close", label: "Close case", icon: "tick-circle" },
      ]}
      more={[
        {
          label: "Set or change",
          items: [
            { id: "status", label: "Status", icon: "status-info" },
            { id: "due", label: "Due date", icon: "calendar-edit" },
            { id: "officer", label: "Officer", icon: "user-tick" },
          ],
        },
        {
          label: "Apply an action",
          items: [
            { id: "export", label: "Export", icon: "export" },
            { id: "print", label: "Print", icon: "printer" },
          ],
        },
      ]}
    />
  );
}
