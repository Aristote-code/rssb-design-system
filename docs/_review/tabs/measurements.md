# Tabs: measurements (AlignUI | Untitled | RSSB)

Sources: `reference/alignui/source/.../components/ui/tab-menu-horizontal.tsx`, `tab-menu-vertical.tsx`, `reference/alignui/ui-tab-menu-*/catalogue/*.png`; `reference/untitledui/source/components/application/tabs/tabs.tsx`, `reference/untitledui/components-tabs/catalogue/06-underline.*`, `08-button-gray-vertical.*`, `11-line.*`.

| Part | AlignUI v1.2 | Untitled UI | RSSB |
|---|---|---|---|
| Horizontal tab height | 48 (h-12) | 14/20 text + pb 10 = 30 (sm) | 48 (control-lg-height) |
| Label | label-sm 14/20 500 | text-sm 14/20 600 | caption-medium 14/20 500 |
| Gap between tabs | 24 (gap-6) | 12 (16 full width), +2+2 label padding | 24 (AlignUI); bar as wide as the tab content |
| Indicator | 2 (h-0.5) primary, animated | 2 (border-b-2) brand | 2 (two 1px border-selected edges), static |
| List line | 1 border-y stroke-soft | 1 border-secondary under | 1 border-default under |
| Chosen label | text-strong (black), icon primary | brand-secondary | text-link, icon same |
| Idle label | text-sub-600 | text-quaternary | text-secondary |
| Icon | 20 | 16 sm / 20 md | 16 (DESIGN: beside 14 text) |
| Count | none | Badge sm, brand when chosen | Badge sm, primary when chosen |
| Overflow | horizontal scroll, chosen centred | none | horizontal scroll, chosen kept in view |
| Vertical tab | 36 (p-8 + 20), radius 8, active bg-weak | 40 (py-10), radius 6, active bg gray | 40 (control-md-height), radius-md, chosen bg-primary-subtle + text-link |
| Vertical gap | 8 | 4 (gap-0.5…) | 4 |
| Focus | none drawn (focus:outline-none) | 2 inset outline | 2 outline, 2 offset (DESIGN), list padded so it is not clipped |
| Keyboard | Radix (automatic) | react-aria (manual) | automatic by default, manual option |
