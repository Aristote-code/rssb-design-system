# Empty state: measurements (AlignUI | Untitled | RSSB)

Internal review note. Measured from the local extracts only (`reference/`); values in px.

Sources:
- AlignUI v1.2: `reference/alignui/INDEX.md` lists "Empty state: none in AlignUI v1.2 base components"; a text search of every `alignui/*/catalogue/*.tsx.txt` for empty / no results finds nothing. AlignUI column is therefore empty.
- Untitled md (page): `reference/untitledui/components-empty-states/catalogue/01-empty-state-example.{light-1440,light-390,dark-1440}.png` + `.anatomy.json` (02 and 04 have the same text block; 03 adds an illustration 172x128). Code is Pro-only; root structure from the MIT source `reference/untitledui/source/components/application/empty-state/empty-state.tsx`.
- Untitled sm (panel): `reference/untitledui/components-drawers/catalogue/11-filters-advanced-empty-state-menu.{light-1440.png,anatomy.json}` (start-aligned in a drawer) and `components-command-menus/catalogue/06-empty-state.light-1440.png` (centred in a menu).
- RSSB: `docs/registry/ui/empty-state.tsx`, measured in `docs/scripts/tests/empty-state.test.mjs` on the fixtures page.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Component | none | `EmptyState` root + Header / Content / Footer parts; `size` sm / md / lg | `EmptyState` with props (`variant`, `size` sm / md, `align`, `icon`, `media`, `title`, `titleAs`, `description`, `actions`) |
| Root | | flex column, centred, `max-w-lg` 512 | flex column, centred (or start), full width of its region |
| Padding | | none (the preview pane pads 128 / 32) | md 64, 32 below 640; sm 32 top and bottom, 0 sides |
| Graphic, md | | featured icon 48 box (radius 10, outline) with 24 icon; illustration 172x128 | 64 circle (`empty-state-media`) in `bg-primary-subtle`, 24 bulk icon `icon-brand` (RSSB Figma 64 circle) |
| Graphic, sm | | 48 featured icon (menu); none (drawer) | 48 circle (`empty-state-media-sm`), 24 icon |
| Graphic → title | | 20 (header `mb-5`); 16 at sm | 16 (`space-16`; 20 is off the RSSB scale) |
| Title, md | | 18/28 600, `h1` | `feature-bold` 24/32 700, `h2` default (`titleAs`) |
| Title, sm | | 16/24 600 | `content-bold` 16/24 700 |
| Title → description | | 8 (md), 4 (sm; 0 in the drawer) | 8 (md), 4 (sm) |
| Description | | 14/20 400 (16/24 at lg), tertiary grey | md `content-regular` 16/24; sm `caption-regular` 14/20; `text-secondary` |
| Text width | | `max-w-88` 352 | `measure-narrow` 400 |
| Text → actions | | 32 (md, `mb-8`), 24 (sm) | 32 (md), 24 (sm) |
| Actions | | footer row, gap 12; buttons 40 (md), 36 in the drawer | row, gap 8 (`space-8`, DESIGN: between buttons); Button md 40 recommended, sm 36 only in dense pointer contexts |
| Actions at 390 | | stay side by side | stacked full width, DOM order, primary last (D-E2 / D-D3) |
| Alignment | | centred; drawer example start-aligned | `align` center (default) / start |
| Dark | | per-example dark shot `01-…dark-1440.png` | semantic tokens; holder `bg-primary-subtle` dark #110b3c, icon #afa8e9 (8.44:1) |

Departures from Untitled, with the reason:
- Title 24 at md instead of 18: the RSSB type ramp has no 18 or 20 bold; `highlight-medium` (18/500) was tried and read weaker than the Button label under it, so `feature-bold` (the panel-title role, the RSSB Figma's weight 700) keeps the hierarchy.
- Description 16 at md instead of 14: RSSB body copy is `content-regular`; member-facing text on phones.
- 64 tinted circle and bulk icon instead of the outlined 48 tile: the RSSB Figma's canonical empty state (`2148:31`) and the DESIGN Illustration rule (`empty-state-media`).
- Gap 8 between actions, stacked on phones: DESIGN spacing and decision D-E2.
- Width 400 instead of 352: `measure-narrow`, which leaves room for French and Kinyarwanda.

Comparison image: `compare.png` (AlignUI: none | Untitled 01 | RSSB no-results md). Figma comparison: `figma-vs-code.png`.
