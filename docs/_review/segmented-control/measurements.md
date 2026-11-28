# Segmented control: measurements (AlignUI | Untitled | RSSB)

Sources: `reference/alignui/source/.../components/ui/segmented-control.tsx`, `reference/alignui/ui-segmented-control/catalogue/01-overview.*`; `reference/untitledui/source/components/application/tabs/tabs.tsx` (button-minimal / button-border), `reference/untitledui/components-tabs/catalogue/04-*`, `05-*`.

| Part | AlignUI v1.2 | Untitled UI | RSSB |
|---|---|---|---|
| Track height | 36 (p-4 + 28) | 40 (md, p-6 + 28) | md 40 / sm 36 (control heights) |
| Track | bg-weak-50, radius 10, no edge | bg-secondary_alt, ring-1 secondary, radius 10/12 | bg-subtle, 1px border-default, radius-md (8) |
| Inset of the tile | 4 | 4–6 | 2 inside the 1px edge |
| Tile | white + toggle shadow, radius 6 | white + shadow-sm (button-border) or ring-1 gray (minimal) | bg-raised + 1px border-strong, radius-sm (4) |
| Label | label-sm 14 500 | text-sm 14 600 | caption-medium 14 500 |
| Idle label | text-soft-400 | text-quaternary | text-secondary (4.5:1) |
| Option widths | equal (auto-cols-fr) | content | equal (auto-cols-fr) |
| Icon | 20 | 16/20 | 16 |
| Semantics | Radix Tabs (tablist) | react-aria Tabs | radio group of native radios |
