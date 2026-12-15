# Selection bar: rules for agents

The actions for the rows a person has ticked in a [Table](table.md) or a list. It floats at the bottom centre of the window while one or more rows are ticked: how many are selected with a button to clear them, up to four sm actions (a destructive one last, in red) and More for the rest. Rows keep no actions of their own: a row opens its record by the link in its primary cell, and the record holds that row's actions. Facts (props, values, tokens) are in [selection-bar.spec.json](selection-bar.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/selection-bar.tsx` to `components/ui/selection-bar.tsx` unchanged (with button.tsx, dropdown-menu.tsx, tooltip.tsx and the Icon files), then:

```tsx
import { SelectionBar } from "@/components/ui/selection-bar";

export function ClaimsSelection({ count, onClear, onAssign }: { count: number; onClear: () => void; onAssign: () => void }) {
  return <SelectionBar label="Selected claims" count={count} onClear={onClear} actions={[{ id: "assign", label: "Assign to me", icon: "user-add", onSelect: onAssign }]} />;
}
```

## Rules

1. **One bar per list, driven by the selection.** `count` and `onClear` come from the Table's selection hook (`selection.count`, `selection.clear`; see [table.md](table.md)). Render it once, after the Table; it shows itself while `count` is more than 0 and never takes focus.
2. **No actions column.** Rows have no Buttons or more menus. The record's reference or name in the primary cell is a link that opens the record (a [Drawer](drawer.md) or its page), and the record holds that one row's actions. To act on one row from the list, tick it and use the bar.
3. **Up to four actions, most used first.** Each is a verb of one to three words with its icon ("Resend", "Assign to me", "Export"). Show only actions that apply to every ticked row; leave out the rest rather than disabling them. The bar puts the fifth and later actions into More; on a narrow window the actions after the first show icon-only (named by their label, with a Tooltip) before any goes into More.
4. **A destructive action goes last, in red** (`destructive: true`), and opens a confirmation (alertdialog) that names how many rows it changes: "Delete 3 claims?". At most one.
5. **More holds the rest, in labelled groups:** `more={[{ label: "Set or change", items }, { label: "Apply an action", items }]}`. Short group labels, sentence case. Leave `more` out when there is nothing more; never put an action in More that has no page or flow behind it.
6. **Say what happened:** after an action, one [Toast](toast.md) with the number of rows ("3 messages resent"), then clear the selection when the rows have changed.
7. **An action that goes to another page** passes `link` (a next/link or `<a>` without children); the bar puts the label in it.
8. **Words from the translation files:** `label` names the toolbar ("Selected messages"); `text` gives "{n} selected", "Clear selection" and "More" in the person's language.
9. **`position="static"`** draws the bar in the flow, for a picture of it in the docs or a design review; never in a product screen.
10. **Never restyle.** `className` is for layout only; the surface, sizes and radius come from the component.

## Good examples

### Claims queue: assign, approve, reject

```tsx
import { SelectionBar } from "@/components/ui/selection-bar";
import type { TableSelection } from "@/components/ui/table";

export function ClaimsQueueBar({ selection, onAssign, onApprove, onAskReject }: { selection: TableSelection; onAssign: () => void; onApprove: () => void; onAskReject: () => void }) {
  return (
    <SelectionBar
      label="Selected claims"
      count={selection.count}
      onClear={selection.clear}
      actions={[
        { id: "assign", label: "Assign to me", icon: "user-add", onSelect: onAssign },
        { id: "approve", label: "Approve", icon: "tick-circle", onSelect: onApprove },
        { id: "reject", label: "Reject", icon: "close-circle", destructive: true, onSelect: onAskReject },
      ]}
    />
  );
}
```

### More in groups, as the reference bars do

```tsx
import { SelectionBar } from "@/components/ui/selection-bar";

export function TasksBar({ count, onClear, onStatus, onAssignee, onExport, onAskDelete }: { count: number; onClear: () => void; onStatus: () => void; onAssignee: () => void; onExport: () => void; onAskDelete: () => void }) {
  return (
    <SelectionBar
      label="Selected cases"
      count={count}
      onClear={onClear}
      actions={[
        { id: "status", label: "Status", icon: "status-info", onSelect: onStatus },
        { id: "assignee", label: "Assignee", icon: "user-add", onSelect: onAssignee },
        { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: onAskDelete },
      ]}
      more={[
        { label: "Set or change", items: [{ id: "due", label: "Due date", icon: "calendar-edit", onSelect: onStatus }] },
        { label: "Apply an action", items: [{ id: "export", label: "Export", icon: "export", onSelect: onExport }] },
      ]}
    />
  );
}
```

### An action that opens another page

```tsx
import Link from "next/link";
import { SelectionBar } from "@/components/ui/selection-bar";

export function MembersBar({ count, onClear, memberIds }: { count: number; onClear: () => void; memberIds: string[] }) {
  return (
    <SelectionBar
      label="Selected members"
      count={count}
      onClear={onClear}
      actions={[{ id: "message", label: "Send a message", icon: "sms", link: <Link href={`/send?to=${memberIds.join(",")}`} /> }]}
    />
  );
}
```

### Translated

```tsx
import { SelectionBar } from "@/components/ui/selection-bar";

export function DemandesBar({ count, onClear, onAssign }: { count: number; onClear: () => void; onAssign: () => void }) {
  return (
    <div lang="fr">
      <SelectionBar
        label="Demandes sélectionnées"
        count={count}
        onClear={onClear}
        text={{ selected: (n) => `${n} sélectionnée${n > 1 ? "s" : ""}`, clear: "Effacer la sélection", more: "Plus" }}
        actions={[{ id: "assign", label: "M'attribuer", icon: "user-add", onSelect: onAssign }]}
      />
    </div>
  );
}
```

## Bad examples, with the fix

### An actions column in the table

```tsx bad unknown-component
import { Button } from "@/components/ui/button";
import { TableCell, TableRowActions } from "@/components/ui/table";

export function ActionsCell({ id }: { id: string }) {
  return (
    <TableCell>
      <TableRowActions label={`claim ${id}`} primaryAction={<Button variant="ghost" size="sm">Review</Button>} />
    </TableCell>
  );
}
```

Fix: no actions column. The claim link in the primary cell opens the claim, which holds its actions; ticked claims act through the SelectionBar.

### The selection mode of the toolbar

```tsx bad unknown-prop
import { TableToolbar } from "@/components/ui/table-toolbar";

export function Toolbar({ count, clear }: { count: number; clear: () => void }) {
  return <TableToolbar label="Claims" title="Claims" selectedCount={count} onClearSelection={clear} />;
}
```

Fix: the toolbar stays as it is while rows are ticked; pass `count` and `onClear` to a SelectionBar after the Table.

### A bar built by hand

```tsx bad raw-element colour-literal
export function Bar({ count }: { count: number }) {
  return (
    <div className="fixed bottom-24 bg-[#110b3c]">
      {count} selected <button>Delete</button>
    </div>
  );
}
```

Fix: the SelectionBar draws the surface, the count, Clear selection and the sm Buttons, and announces the count.
