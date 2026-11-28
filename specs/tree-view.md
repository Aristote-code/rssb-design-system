# Tree view: rules for agents

A hierarchy people open level by level and choose from, with single choice or tri-state checkboxes, the WAI-ARIA tree keyboard and children that load on first open. Facts (props, values, tokens) are in [tree-view.spec.json](tree-view.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/tree-view.tsx` to `components/ui/tree-view.tsx` unchanged (it needs the RSSB Checkbox, Spinner, Button and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
"use client";
import { TreeView, type TreeItem } from "@/components/ui/tree-view";

const areas: TreeItem[] = [{ id: "kigali", label: "Kigali City", children: [{ id: "gasabo", label: "Gasabo" }, { id: "kicukiro", label: "Kicukiro" }] }];

export function ReportAreas() {
  return <TreeView label="Areas covered by the report" items={areas} selectionMode="multiple" />;
}
```

## Rules

1. **For a hierarchy opened level by level:** province, district, sector, cell; a claim's folders; an employer's branches. One level is a `CheckboxGroup` or `Select`; one place from a long list is a `Combobox`.
2. **Name the tree** with `label`, and each item as people know it (the official area names, never codes alone).
3. **`multiple` for picking areas.** A parent ticks everything under it; a partly ticked parent reads mixed. `onSelectedChange` gets every fully ticked id, parents included.
4. **`single` for one place,** `none` to browse.
5. **Load deep levels with `onLoadChildren`** (`hasChildren: true`); the tree shows the Spinner, the rows, or the error with Try again.
6. **A long tree goes in a bordered `ScrollArea`.** Open only the levels that matter (`defaultExpanded`).
7. **Disable an item only with a `description` that says why.**

## Good examples

### Areas covered by a report

```tsx
"use client";
import { TreeView, type TreeItem } from "@/components/ui/tree-view";

const areas: TreeItem[] = [
  { id: "kigali", label: "Kigali City", description: "3 districts", icon: "location", children: [{ id: "gasabo", label: "Gasabo" }, { id: "kicukiro", label: "Kicukiro" }, { id: "nyarugenge", label: "Nyarugenge" }] },
];

export function ReportAreas() {
  return <TreeView label="Areas covered by the report" items={areas} selectionMode="multiple" defaultExpanded={["kigali"]} />;
}
```

### Districts that load on open

```tsx
"use client";
import { TreeView, type TreeItem } from "@/components/ui/tree-view";

const provinces: TreeItem[] = [{ id: "north", label: "Northern Province", hasChildren: true }];

export function LazyAreas({ fetchDistricts }: { fetchDistricts: (id: string) => Promise<TreeItem[]> }) {
  return <TreeView label="Areas" items={provinces} selectionMode="multiple" onLoadChildren={(item) => fetchDistricts(item.id)} text={{ loading: (p) => `Loading districts in ${p}` }} />;
}
```

### One branch

```tsx
"use client";
import { TreeView, type TreeItem } from "@/components/ui/tree-view";

const branches: TreeItem[] = [{ id: "hq", label: "Head office", children: [{ id: "huye", label: "Huye branch" }, { id: "musanze", label: "Musanze branch" }] }];

export function Branch() {
  return <TreeView label="Branch" items={branches} selectionMode="single" defaultExpanded={["hq"]} />;
}
```

### Browse a claim's documents

```tsx
"use client";
import { TreeView, type TreeItem } from "@/components/ui/tree-view";

const docs: TreeItem[] = [{ id: "medical", label: "Medical reports", icon: "folder", children: [{ id: "d1", label: "discharge.pdf", icon: "document-text" }] }];

export function ClaimDocuments() {
  return <TreeView label="Claim documents" items={docs} defaultExpanded={["medical"]} />;
}
```

## Bad examples, with the fix

### A selection mode that does not exist

```tsx bad unknown-value
import { TreeView } from "@/components/ui/tree-view";

export function Areas() {
  return <TreeView label="Areas" items={[]} selectionMode="radio" />;
}
```

Fix: `selectionMode="single"` for one item, `"multiple"` for checkboxes.

### Colour on the rows

```tsx bad colour-literal
import { TreeView } from "@/components/ui/tree-view";

export function Areas() {
  return <TreeView className="bg-[#f4f4ff]" label="Areas" items={[]} />;
}
```

Fix: leave the colours alone; the chosen row already takes the Selected rows fill.

### A prop the tree does not have

```tsx bad unknown-prop
import { TreeView } from "@/components/ui/tree-view";

export function Areas() {
  return <TreeView showLines={false} label="Areas" items={[]} />;
}
```

Fix: the guide lines are part of the tree; there is nothing to turn off.
