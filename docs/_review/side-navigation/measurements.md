# Side navigation: measurements (internal)

Sources: `reference/untitledui/components-sidebar-navigations/catalogue/06-sections-subheadings.anatomy.json`, `02-simple.anatomy.json` (+ `.light-1440.png`). AlignUI v1.2 has no sidebar component (`reference/alignui/INDEX.md`: "no sidebar component; see docs-patterns.md"), so its column is the tab-menu-vertical item where relevant.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Panel width | n/a | 276 + 4 inset (280) | 272 (`sidenav-width`), inset space-16 on bg-page |
| Panel edge / radius | n/a | ring-1 secondary, radius 12 (floating) | border-default 1px, radius-lg 12 |
| Panel padding | n/a | 16 top, 16 across | 16 top, 16 across, 16 bottom |
| Item height | 36 (tab-menu-vertical) | 36 (py-8 + 20 line) | 40 (py-8 + 24 line = control-md-height) |
| Item padding x | 8 | 8 (12 nested) | 12 (nested 40) |
| Icon / gap | 20 / 8 | 20 / 8 | 20 / 8 |
| Label | 14/20 500 | 14/20 600 | 16/24 500 (content-accent) |
| Item gap | 8 | 2 | 4 |
| Item radius | 8 | 6 | 8 (radius-md) |
| Current | bg-weak, icon primary | bg-active (grey), text-secondary-hover | bg-primary-subtle, text-link |
| Section label | n/a | 12/18 700, uppercase, grey | 14/20 500 (caption-medium), sentence case, text-secondary |
| Section gap | n/a | 20 | 16 |
| Count | n/a | Badge sm modern (22 tall, 12/18) | Badge sm primary / error (24 tall, 14/20) |
| Group chevron | n/a | 16, chevron-down at end | 20 chevron-down, turns 180 |
| Nested indent | n/a | label aligned (pl 40) | pl-40 (label aligned) |
| Footer | account card (bordered) | account card | UserChip (Outline Button look, 48) |
| Collapsed (slim) | n/a | 68 rail | 80 (`sidenav-collapsed-width`) |
| Mobile | n/a | header with hamburger, full-height drawer | ghost Button "Menu", drawer 272 max (100vw - 48), scrim |
