# Table: component brief

Wave C3 (data display). Rows of records the member or officer compares and acts on: claims, contributions, members, health facilities. Code names `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`, `TableFooter`, plus `TableRowActions`; file `docs/registry/ui/table.tsx`. Native HTML table, not a data grid.

`MISSING: name` marks a value no token covers (README §6).

## 1. Sources

| Node | Where | Role |
|---|---|---|
| `410:2186` Table Cell (Table Cell × Default `410:2179` / Hover `410:2187` / Selected `417:5113`, Header Cell `411:2800`) | DRAFT - SANDRA `19:16` | **Wins** for cell anatomy and states: text 14/20, bottom divider `Neutrals200`, header fill `Neutrals100` with 12/20 700 labels, optional checkbox, avatar, icon, badge, actions, button (10 booleans). TABLES ✅ `20:40` is empty. |
| `410:2133` Table Cell Item/Action | DRAFT - SANDRA | **Wins** for row actions: eye, edit, trash icons (16–17px), hidden `More`. |
| `421:36165` Component 5 (Breakpoint Desktop `421:31224`, Mobile `421:31223`, Breakpoint3 `422:13690`) | DRAFT - SANDRA | **Wins** for the composed table: title + description + actions toolbar (`416:5770`), filter chips, header row (`414:18186`, 52 tall), 70px rows, checkbox + avatar + name, status Badge, three row-action icons, horizontal scroll bar. Mobile keeps two columns (name, action). Breakpoint3 is the empty table. |
| `411:8113` Tables | DRAFT - SANDRA | The frame that holds the above plus Pagination and States. |

## 2. Anatomy

```
<div class="table-container">        edge, radius, horizontal ScrollArea
  <Table>
    <TableCaption>                   title (visible or visually hidden)
    <TableHeader>
      <TableRow>
        <TableHead> [select-all]   Patient   Status ↕   Facility   Amount   <span sr-only>Actions</span>
    <TableBody aria-busy?>
      <TableRow selected?>
        <TableCell> [checkbox]  [Avatar] Name   <Badge>   text   number   <TableRowActions>
    <TableFooter>?                   totals row
  </Table>
  <div class="table-footer">        summary text + Pagination
```

The toolbar above the table (title, search, filters, Download, Add) is page layout made of Input, Select and Button, not part of `Table`.

## 3. Props / variants

| Prop | On | Type | Default | Notes |
|---|---|---|---|---|
| `density` | `Table` | `"comfortable" \| "compact"` | `"comfortable"` | Row height 56 / 44 (§4). `compact` pairs with `sm` (36) controls in cells. Figma rows are 70. |
| `responsive` | `Table` | `"scroll" \| "stack"` | `"scroll"` | Below `MISSING: breakpoint-md`: `scroll` keeps the table and scrolls it sideways; `stack` turns each row into a labelled card (§7). |
| `stickyHeader` | `Table` | `boolean` | `false` | Header stays in view inside a height-limited container. |
| `selected` | `TableRow` | `boolean` | `false` | Set when the row's checkbox is checked; styling only. |
| `align` | `TableHead`, `TableCell` | `"start" \| "end"` | `"start"` | `end` for amounts and counts. |
| `sort` | `TableHead` | `"ascending" \| "descending" \| "none"` | none | Present only on sortable columns; renders a sort button. |
| `onSortChange` | `TableHead` | `() => void` | | |
| `label` | `TableRowActions` | `string` | required | Row's name, used in every action's `aria-label` ("Edit claim CLM-0142"). |

Figma's ten cell booleans (`Check Box`, `Leading Icon`, `With avatar`, `Text Label`, `With Badge`, `With Actions`, `With Button`, `Trailing Icon`, `Text`, `Category Icon`) become composition: put a Checkbox, Avatar, Badge, Button or `TableRowActions` in the cell.

## 4. Sizes and spacing

| Part | `comfortable` | `compact` | Figma |
|---|---|---|---|
| Row height (min) | `MISSING: table-row-comfortable-height` = 56 | `MISSING: table-row-compact-height` = 44 | 70 (24 + 20 + 24 + 1 divider) |
| Header row height | same as body row | same | 52 (desktop), 68 (cell component, mobile) |
| Cell padding x | `space-16` | `space-12` | 40 |
| Cell padding y | `space-8` (text centred, rows grow when text wraps) | `space-4` | 24 / 16 |
| Gap inside a cell (checkbox, avatar, text) | `space-12` | `space-8` | 16, 10 |
| Cell text | `caption-regular` | `caption-regular` | 14/20 **500** |
| Secondary line in a cell | `caption-regular`, `text-muted` | | hidden `Supporting text` |
| Header text | `caption-bold` | `caption-bold` | **12**/20 700 |
| Avatar in cell | Avatar `xs` (24) | Avatar `xs` | 24 ("MC") |
| Badge in cell | Badge `sm` | Badge `sm` | Badge Small 28 |
| Row action buttons | Button `ghost` `iconOnly` `size="sm"`, gap `space-4` | same | 16–17px icons, gap 16, no hit area |
| Row action icons | 16 (Button `sm` sets it) | | Eye 17, Edit 16, Trash 16 |
| Container radius | `radius-lg` | | header cells 6 or 16 corners |
| Container edge | `border-width`, `border-default` | | none (table edge comes from the page) |
| Divider | `border-width`, `border-default` (bottom of each row) | | 1px `Neutrals200` |
| Footer (summary + Pagination) padding | `space-12` `space-16` | | pagination frame padding 8 |

## 5. States

| State | Figma | Brief |
|---|---|---|
| Row default | yes | yes |
| Row hover | yes (`410:2187`) | yes, only when the row has actions or is selectable |
| Row selected | yes (`417:5113`) | yes, with a checked checkbox (never colour alone) |
| Focus-visible | no | on every interactive element in the row (checkbox, link, buttons); rows themselves are not focusable |
| Sorted column | no | header shows `sort` icon direction + `aria-sort` |
| Loading | no | `aria-busy="true"` on `TableBody`, Skeleton rows (5 by default) at the row height |
| Empty | Breakpoint3 `422:13690` (whole table replaced) | one full-width row with `EmptyState size="sm"`; the header stays so the columns are understood |
| Error | no | one full-width row with `EmptyState variant="error" size="sm"` and "Try again" |
| Disabled row | no | not supported; explain in the row instead |

## 6. Colour per state

| Part | Token | Light | Dark | Figma |
|---|---|---|---|---|
| Container | `bg-surface` | | neutral-800 | white |
| Header fill | `bg-subtle` | | neutral-800 (same as surface; the divider separates) | `Neutrals100` |
| Header text | `text-secondary` | 8.02:1 on `bg-subtle` | 10.58:1 | `Gray/900` `#101828` (remote style) |
| Cell text | `text-primary` | | | `Gray/900` |
| Secondary line | `text-muted` | 4.78:1 on `bg-subtle` (hover), 5.03:1 on white | | |
| Numbers | `text-primary`, tabular figures | | | |
| Divider and container edge | `border-default` | decorative | | `Neutrals200` |
| Row hover | `bg-subtle` | | | `#FCFBFE` (`Primary00`) |
| Row selected | `bg-primary-subtle`; secondary text switches to `text-primary` (DESIGN: `text-muted` is not checked there) | | primary-900 | `#F9F8FD` (`Primary10`) |
| Sort icon | `icon-default` (inactive), `icon-strong` (active) | | | none |
| Row action icons | `icon-strong` via Button `ghost` | | | `Neutrals500`; trash in red |
| Focus ring | `border-focus` | | | none |

The Figma trash icon is red; in a table every row would show a red mark. Here all row actions are neutral ghost Buttons and the destructive meaning moves to the confirmation dialog (`modal.md`, `alertdialog`), as Button rule 3 requires.

## 7. Behaviour and accessibility

- Pattern: a static HTML **table** (`<table>`, `<th scope="col">`, `<caption>`), not the APG Grid. Use the APG Grid only if cells must be edited in place (not planned).
- Caption: every table has one; visually hidden when the page heading already names it, linked by `aria-labelledby` otherwise.
- Sortable header (APG "Sortable Table" example): the `th` holds a `<button>` with the column name and a sort icon; the `th` has `aria-sort="ascending|descending"` on the sorted column only. Announce "Sorted by amount, descending" in a status region.
- Selection: first column holds a Checkbox labelled by the row ("Select claim CLM-0142"); the header has "Select all claims on this page" (tri-state). The selected count and bulk actions appear in a toolbar announced through `role="status"` ("3 claims selected").
- Row actions: each icon-only Button has an `aria-label` that includes the row ("View claim CLM-0142"). More than two actions → one `more` Button opening a menu (Figma's hidden `More`).
- Whole-row click: not used. Make the primary cell a link (the name or reference); other cells stay plain.
- Numbers right-aligned with `font-variant-numeric: tabular-nums`; currency "RWF" in the column header, not in every cell, when all rows share it.
- Responsive:
  - `scroll` (default): the container scrolls horizontally inside a `ScrollArea` (focusable region, `aria-label` = caption); the first column can be sticky; nothing is cut off.
  - `stack`: below `MISSING: breakpoint-md` each row becomes a list item: the primary cell as the item title, then `<dl>` of header/value pairs, actions at the end. Use for member-facing lists on mobile. Sandra's Mobile breakpoint (two columns: name and actions) hides data without saying so; the stack layout replaces it.
- Loading: `aria-busy` on the body; Skeleton rows are `aria-hidden`; a visually hidden "Loading claims" in the status region.
- Motion: hover fill uses `duration-fast`, off under reduced motion.

## 8. Content

- Column headers: one or two words, sentence case, units in the header ("Amount (RWF)", "Paid on").
- One fact per cell; dates in the product's format ("12 Nov 2026"); empty cells show "—" with `aria-label="None"`.
- Status columns use Badge words ("Paid", "Overdue"), never colour alone.
- Reference numbers in the primary column are links.

Examples:
- Claims: Reference (link) · Patient · Facility · Amount (RWF) · Status (Badge) · Submitted on · actions View / More.
- Contributions: Period · Employees · Amount due (RWF) · Paid on · Status ("Paid", "Overdue").
- Employer's members: Select · Name (Avatar xs + name, secondary line National ID) · Category · Status · actions Edit / More.

## 9. Figma differences

| What | Figma | Brief | Why |
|---|---|---|---|
| Rows 70, header 52 / 68 | | 56 / 44 by density | 70 shows a fifth fewer rows per screen than 56; `MISSING` tokens |
| Cell padding 40 / 24 | | `space-16` / `space-8` | §8 #11 (40 horizontal is wide for 6+ columns) |
| Cell text 14/20 500 | | `caption-regular` | DESIGN: table cell `caption-regular` |
| Header 12/20 700 | no 12px style | `caption-bold` (14/20) | DESIGN: table header `caption-bold`; §8 #23 |
| Text colour `Gray/900` remote style | | `text-primary` / `text-secondary` | recheck C4, §8 #7 |
| Hover `#FCFBFE`, selected `#F9F8FD` | Primary00/10 | `bg-subtle` / `bg-primary-subtle` | §8 #8: tints dropped; selected must differ from hover |
| Header cell radius 6 / 16 per cell | | container `radius-lg`, cells square | §8 #13 |
| Row action icons 16 and 17, gap 16, no button | | Button `ghost` `iconOnly` `sm` | hit area, focus, labels; Eye 17px off grid |
| Red trash per row | | neutral ghost + confirm dialog | Button rule 3; status-colour noise |
| Mobile: two columns only | | `stack` layout or scroll | hidden data |
| Ten booleans on one cell | | composition | §8 #34 naming, maintainability |
| States missing focus | | added | §8 #20 |
| Pagination frame inside the table | | `TableFooter` area holds `Pagination` | pagination brief |

## 10. Open questions

1. **Density.** Default `comfortable` 56 for member-facing screens and `compact` 44 for officer back-office tables. Confirm, or keep Figma's 70 as `comfortable`?
2. **Mobile.** Default `scroll` everywhere, `stack` opt-in for member-facing lists. Or make `stack` the default on phones?

## 11. Renders

- `shots/410-2186@2x.png` Table Cell states, `shots/410-2133@2x.png` row actions.
- `shots/421-36165@2x.png` Component 5 (desktop, mobile, empty).
- `shots/411-8113@2x.png` Tables frame.
