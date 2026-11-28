# Table: intentional differences

Internal review notes; never linked from the docs.

| What | Canonical / brief | RSSB build | Why |
|---|---|---|---|
| Row height | Untitled 72, Figma 70 | 56 comfortable / 44 compact (`table-row-*-height`) | D-T1; more rows per screen |
| Header height | Untitled 44 vs rows 72 | same as body rows | D-T1 |
| Header label | Untitled text-xs semibold | `caption-bold` 14/20 | DESIGN table header role; no 12px style |
| Frame | Untitled ring + shadow-xs | `border-default`, no shadow | RSSB elevation: tables are flat |
| Row actions | Untitled trash + pencil, Figma eye/edit/red trash | one ghost Button + more menu | D-T3; Button rule 3 (no red in rows) |
| Responsive default | D-T2: comfortable → stack | `scroll` default for both densities; `stack` opt-in | Coordinator spec asks horizontal scroll inside the region on phones; brief §3 default scroll. Open question in the report |
| First column sticky in scroll mode | D-T2 | not built | With a checkbox column first it would pin only the checkbox; left for a later round |
| Stack card | D-T2: title link stretched with chevron-right, Badge top right | title = primary cell, label/value lines, actions top-end | Keeps one link target per record; no stretched overlay over the menu Button |
| Sticky header | brief: header stays in view | caps the rows region at ~8 comfortable rows (calc on `table-row-comfortable-height`) | A sideways-scrolling region is its own scroll container; sticking to the viewport is impossible inside it |
| Hover | brief: only when actionable | every body row | Untitled and AlignUI do; helps reading across wide rows |
| Toolbar search width | IMISANZU screens truncate the placeholder | SearchField `sm:min-w-dialog-sm-width` (440) in examples | No table-toolbar width token; gap reported |
| Expandable rows | IMISANZU states sheet | TableExpandButton (chevron-right, rotates 90) + TableExpandedRow on `bg-subtle` | Coordinator note |
| Page size | D-P6: in the table footer | PaginationPageSize (Dropdown menu radio) in the footer | Select's label is always above its box (Forms rule) and cannot sit inline; Untitled shows "Rows per page" inline |
