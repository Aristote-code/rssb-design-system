# Breadcrumbs: measurements

Sources: `reference/alignui/ui-breadcrumb/catalogue/01-overview.anatomy.json` (+ `source/breadcrumb.tsx.txt`), `reference/untitledui/components-breadcrumbs/catalogue/02-breadcrumbs-text.anatomy.json`.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Container | div, flex-wrap, gap 6 | nav > ol, gap 8 | nav[aria-label] > ol, gap-x 8, gap-y 4 (space-8 / space-4) |
| Label type | 14/20 500 (label-sm) | 14/20 600 | 14/20 500 (caption-medium) |
| Ancestor colour | text-sub-600 #5c5c5c | gray-600 | text-secondary |
| Ancestor hover | text-strong + underline | darker | text-primary + underline |
| Current | text-strong-950, not a link | brand-700 | text-primary, aria-current span |
| Separator | 20 box, arrow icon, text-disabled-300 | chevron 16, gray-300 | chevron-right 16 (icon-16), icon-default, aria-hidden |
| Home | icon 20 | icon 20 | the word "Home" on public pages only |
| Collapse | none | "..." text item | ghost sm iconOnly Button `more` opening a Dropdown menu (row kept 20 with -my-8) |
| Link target | 20 | 20 | 28 (transparent ::before, 4 above and below) |
| Mobile | none | none | back link: arrow-left 16 + parent title (Link standalone sm) |
