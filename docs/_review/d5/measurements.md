# D5 Navigation: measurements (AlignUI | Untitled | RSSB)

Internal review file, never linked from the docs.

| Part | AlignUI v1.2 | Untitled UI | RSSB |
|---|---|---|---|
| Dot stepper dot | 8 (small), 4 (xsmall); gap 10 / 6 (`reference/alignui/ui-dot-stepper/catalogue/02-size.anatomy.json`) | 8 gap 12 (md), 10 gap 16 (lg) (`reference/untitledui/components-pagination/catalogue/13-pagination-dot.anatomy.json`) | 8 round, current a 24 x 8 bar; 24 square targets, so dots sit 16 apart (WCAG 2.5.8 target and shape-not-colour for the current step) |
| Dot colours | current primary, rest bg-soft-200 | current brand, rest bg-quaternary | current `bg-primary`, rest `bg-muted-hover`, hover `bg-primary-subtle-pressed` |
| Line pagination (reference only) | none | 6 / 8 tall bars, gap 8 / 12 (`14-pagination-line`) | not built: dots cover the walkthrough case |
| Vertical tab menu row | p-8, radius 8 (rounded-lg = 10 in AlignUI scale), label-sm 14/20, gap 8 icon, 8 between rows (space-y-2), active bg-weak-50 text-strong-950 (`reference/alignui/ui-tab-menu-vertical/catalogue/source/tab-menu-vertical.tsx.txt`) | n/a | Section nav fill: padding 8 12, min 36, `rounded-md`, `caption-medium`, 4 between rows (as Side navigation and Stepper rows), current `bg-primary-subtle` + `text-link` (RSSB current-item pattern, as Side navigation) |
| Heading over the menu | subheading-xs uppercase text-soft-400, px-8 py-4 mb-8 | n/a | `caption-bold` `text-secondary`, sentence case (RSSB: no uppercase tracked labels), 8 above the list |
| "On this page" rail | n/a | left rule, active segment brand 2 | Section nav line: 1 `border-default` rule, current a 2 wide `bg-primary` bar, links 12 from the rule |
| Sidebar header switcher | n/a | account card in the footer with chevron-selector (`components-sidebar-navigations/02-simple`) | app switcher: ghost icon Button md (category) at the header's end, Dropdown menu of products as links |
| Header action controls | n/a | 40 tall ghost/secondary buttons 8 apart (`components-header-navigations`) | Language switcher menu: Button ghost md 40 (outline on public headers) |
| Page numbers (unchanged) | 32 squares (`ui-pagination`) | 40 squares (`components-pagination`) | unchanged: 36 / 40 |
| Load more | none | none | "Showing 20 of 248" caption-regular over a Button outline md, 12 apart, centred (standard feed pattern) |
| Bottom tab bar | none in the extracts | none in the extracts | icon 24, label 12/16 medium (new `label-sm`), 8 above and below, min 56 tall; Material 3 navigation bar and iOS tab bar as the standard |
