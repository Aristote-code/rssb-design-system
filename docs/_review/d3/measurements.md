# D3 Table power: measurements (AlignUI | Untitled | RSSB)

Sources: `reference/alignui/ui-data-table/catalogue/01-row-selection.{tsx.txt,light-1440.png}`, `reference/alignui/ui-data-table/catalogue/source/table.tsx.txt`,
`reference/untitledui/components-tables/catalogue/01-table-example.{tsx.txt,light-1440.png}`, `reference/untitledui/components-tables/catalogue/install/components/application/table/table.tsx.txt`,
`reference/untitledui/components-context-menus/catalogue/{01,02,03}-*.{tsx.txt,open-1440.png}`, `content.md`.

| Part | AlignUI | Untitled | RSSB (this batch) |
|---|---|---|---|
| Selection column | own first column, Checkbox.Root (16) | own column `w-11`, `pl-6 pr-0`, Checkbox md (16 box) | own first column, Checkbox sm (16 box), cell shrinks to content (`has-[checkbox]:w-0`, existing) |
| Select-all | header Checkbox with indeterminate | header Checkbox (react-aria selection, indeterminate) | `TableSelectAll`: checked / "indeterminate" over the rows shown |
| Range select | none (tanstack default) | Shift-click (react-aria) | Shift-click via `useTableSelection.toggle(key, { range })` |
| Selected row | none in the demo | `selected:bg-secondary` (same as hover) | `bg-primary-subtle` (existing; ticked Checkbox carries the meaning) |
| Bulk actions | none | none in table; bulk bar is a page pattern | `TableToolbar selectedCount / onClearSelection` (existing D-wave toolbar), fed by `selection.count` / `selection.clear` |
| Sort trigger | label + 20 filled icon (ExpandUpDown / ArrowUpS / ArrowDownS), `text-sub-600` | label + 12 icon stroke 3 (ChevronSelectorVertical / ArrowDown, rotated when ascending), `text-fg-quaternary` | label + 16 linear `sort` / `arrow-up` / `arrow-down` (existing); icon-default idle, icon-strong sorted |
| Sort order | toggle asc / desc (tanstack) | `SortDescriptor` asc / desc | `useTableSort`: asc / desc toggle, `firstDirection` per column, empty values last, `Intl.Collator` numeric |
| Sort announcement | none | react-aria live announcement | table status region: "Sorted by Amount (RWF), descending" (automatic) |
| Sticky header | none | none | `stickyHeader` (existing); cells now `border-separate border-spacing-0` so the header keeps its bottom edge while stuck (Untitled draws its row lines with `::after` for the same reason) |
| Detail panel | none | none | `TableExpandButton` + `TableExpandedRow` (existing): bg-subtle, 24 / 16 padding |
| Row menu | none | trash + edit icon buttons per row | ghost more Button `sm` + Dropdown menu (existing); `contextMenu` adds right-click |
| Context menu | none | "reuse the same Dropdown component as our dropdown menus — only the trigger changes" (content.md); placement "bottom left" at the pointer; `w-60` | `DropdownMenuContextTrigger`, a part of Dropdown menu; same content and items; opens to the end of the pointer (side right, align start, 2 off), flips at edges; menu width from the Dropdown menu (menu-min-width) |
| Context menu triggers | n/a | right-click, long-press (react-aria), menu key | right-click, Shift+F10 / menu key; Android long-press fires `contextmenu` natively; iOS has none, so the more Button always stays |
