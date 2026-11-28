# D2 Combobox family: measurements

Measured from the local extracts only (`reference/untitledui/…`, `reference/alignui/…`). px.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Combobox box height sm / md / lg | 32 / 36 / 40 (`ui-select/catalogue/source/select.tsx.txt`: h-8, h-9, h-10) | 36 / 40 / 44 (`components-select/catalogue/04-sizes`; `08-search.anatomy.json` box 40) | 36 / 40 / 48 (control-*-height, size parity with Button) |
| Box radius | 8 / 10 (rounded-lg, rounded-10) | 8 (`components-multi-select/02-default.anatomy.json` trigger radius 8) | radius-md 8 |
| Chevron | 20 | 16 (Untitled chevron-down, `02-default.open-1440.png`) | 16 (field chevron rule) |
| Search inside the box | n/a | search icon leading, input in the box (`08-search`, `09-tags` TagSelect) | text input is the box itself; leadingIcon optional |
| Panel | p-1 (4), radius 8-10, shadow | 4 inset, radius 8, border, shadow-lg, max-h ~ 7 rows (`02-default.open`) | the Select panel: space-4, radius-md, border-default, shadow-float, menu-max-height |
| Option row | 36 tall, 8 inset | 40 tall rows (`02-default.open`: 42 pitch incl. 2 gap), label 16 + supporting text | 40 (48 on touch), label + second line (description) under it, tick-circle at the end |
| Selected marker | check icon at end | checkbox at start (multi) / check at end (single, `06-dropdowns.open`) | tick-circle at end, both modes (RSSB Select / Dropdown menu rule) |
| Chips in a multi box | n/a | Tag sm inside the box, 24-28 tall, wrap (`select/tag-select.tsx`, `input/input-tags.tsx`) | Tag sm 28 inside the box, space-4 between rows, box grows from control height |
| Tag input | n/a | InputTags: Enter adds, Backspace focuses the last tag (`input/input-tags.tsx`) | same keys; comma, semicolon and paste split; blur adds |
| Filter bar controls | n/a | 36 tall buttons and search, radius 8, padding 12 (`components-filter-bars/01-filter-bar-example.anatomy.json`) | sm 36 Buttons, gap space-8 |
| "Filters" count | n/a | count chip after the label (`12-filter-dropdown-active.open`) | count in the label ("Status (2)") and Button secondary while on |
| Active filters / Clear all | n/a | rows of filter + value + ×, "Clear all" outline (`09-advanced-filter-active`) | removable Tags "Status: Paid" + Clear all (ghost sm) |
| Table toolbar | data table with selection column (`ui-data-table/01-row-selection`) | title + count badge, actions at the end (`components-tables/01-table-example`) | title feature-bold + count, sm tools, TableToolbarActions at the end, bulk bar on selection |

Decisions where RSSB departs:
- Box heights follow RSSB size parity (36 / 40 / 48), not the references' 32-44.
- One selected marker everywhere (tick-circle at the end), as Select and Dropdown menu already do; Untitled's leading checkbox is not reused, so a single and a multiple list read the same.
- Filter count lives in the Button label (readable, translatable, not colour only) instead of a separate chip.
- Option rows stay 40 minimum (48 touch), the RSSB target, where AlignUI uses 36.
