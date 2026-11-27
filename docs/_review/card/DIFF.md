# Card: code vs Figma, every intentional difference

Internal review file. Figma sources: canonical `2146:314` Card, `2146:10891` Card / With Action, `2146:10898` Card / Selected (renders `audit/shots-2/`); Daniel's drafts `560:14178`, `427:15296/15310/15324` (taste only). UX authority: `audit/benchmarks/DECISIONS-display.md` (D-C4, D-CA1 to D-CA8) and `audit/benchmarks/card.md`. Comparison image: [figma-vs-code.png](figma-vs-code.png) (source `figma.html`); references: [reference-compare.png](reference-compare.png).

| # | What | Figma | Code | Why |
|---|---|---|---|---|
| 1 | Name | Card (Daniel: "Container") | `Card` + `CardHeader`, `CardTitle`, `CardDescription`, `CardFooter`, `CardSelectable` | D-CA1 |
| 2 | Three components | Card, Card / With Action, Card / Selected | One `Card` with optional parts; selected through `CardSelectable` | Recheck C-3, D-CA7 |
| 3 | Elevation | 1px Neutrals200 edge + Shadow - Subtle | 1px `border-default`, no shadow | D-CA2 |
| 4 | Variants | Daniel: Plain / Shadow / Border / Hover | `outline` (default), `subtle` (`bg-subtle`, `bg-page` in dark, no edge) | D-CA2; dark fill: `docs/_review/t16/measurements.md` §2 |
| 5 | Radius | 10 (Daniel 16) | `radius-lg` 12 | Brief §9, radius scale |
| 6 | Padding | 24 (Daniel 20) | 24 from 640 up, 16 below (`responsive`); `md` 16 | D-CA3 |
| 7 | Eyebrow | "CATEGORY" 12/16 bold upper case, indigo, 8px dot | `caption-medium`, `text-secondary`, sentence case, no dot | D-C4, D-CA4 |
| 8 | Title / description | title ~18 bold, description 16 `Neutrals500` | title `content-bold` (md) or `feature-bold` (lg); description `caption-regular` `text-secondary` | Brief §3, §9; Untitled card header 16/24 + 14/20 (canonical-first) |
| 9 | Header action | none | optional `action` at the end of `CardHeader` | D-CA4 |
| 10 | Footer action | "Learn more →" text with a glyph | `CardFooter` with Button `link` `sm` (no padding: the label starts at the content edge), `arrow-right` icon, verb + noun | D-CA5, brief §9, T16 |
| 11 | Selected | Primary50 fill, 1.5px Primary edge, no control | Radio or Checkbox at the start in every state, `bg-primary-subtle`, 1px `border-selected`, description `text-primary`; no corner tick | D-CA7 |
| 12 | Whole-card link | Daniel Hover style; brief `asChild` | `CardTitle href`: stretched title link, trailing `chevron-right` 20 `icon-default`, hover `border-strong`, ring round the card; no `asChild` | D-CA6 |
| 13 | Hover | Daniel only | link and selectable cards: edge `border-strong`; static cards none | Brief §5, D-CA6 |
| 14 | Disabled | none | selectable option only: `bg-subtle`, no hover, the control's disabled look | Radio/Checkbox disabled; a card itself is never disabled |
| 15 | Media / horizontal layout | Daniel Size=Small, 180px image | not built | Not in this task's scope (see report, open question) |
| 16 | Dark theme | none | every part from semantic tokens, both themes | D2 |

## Known compromises

- **Disabled option circle on `bg-subtle`**: the Radio's disabled empty circle is `bg-subtle` with `border-strong-disabled`, so on the disabled card's `bg-subtle` fill it is faint (decorative by WCAG; the label fade and the reason in the description carry it). Unchanged because Radio is not this component's file.

## Screenshots in this folder

| File | Shows |
|---|---|
| `reference-compare.png` | AlignUI v1.2 / Untitled UI / RSSB side by side |
| `figma-vs-code.png` | Figma canonical vs code (light, 2x) |
| `states-light.png`, `states-dark.png` | States compared: static, link, selectable by state, with the token table |
| `page-light-1440.png`, `page-dark-1440.png`, `page-light-390.png`, `page-dark-390.png` | Top of the docs page |
| `long-labels-390-light.png`, `long-labels-390-dark.png` | French and Kinyarwanda at 390 |
| `parts/*-light.png`, `parts/*-dark.png` | 2x crops of the examples |
