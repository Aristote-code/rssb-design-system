# Checkbox: code vs Figma, every intentional difference

Internal review file. Figma source: `306:75843` "Checkbox" set (DRAFT - SANDRA), `Type=Checkbox` (unchecked sm `306:75098` / Hover `306:75074` / Focused `306:75026` / Disabled `306:75050`; checked sm `306:75002` / `306:74978` / `306:74930` / `306:74954`; md `306:75110`, `306:75014`); Eric's state row `1453:14069`. UX authority: `audit/benchmarks/checkbox.md` and `audit/benchmarks/DECISIONS-forms.md` (D-F1 to D-F12, D-C1 to D-C7).

Comparison image: [figma-vs-code.png](figma-vs-code.png): Figma at 2x | code light at 2x | code at 50% over Figma | code dark. Rows: default, hover, focus-visible, disabled; columns: sm unchecked, sm checked, md unchecked, md checked. The overlay shows the geometry matches: boxes 16 and 20, radius 4, same positions.

| # | What | Figma | Code | Why |
|---|---|---|---|---|
| 1 | Checked look | `Primary50` fill, indigo edge and indigo tick | `bg-primary` fill + white tick (`text-on-primary`, 9.33:1); edge `border-primary` | D-C1 / D-F12: solid fill in 6/6 products and Material, Carbon, Atlassian, Primer; the tinted box differed from empty by 1.20:1 |
| 2 | Checked edge in dark | none (no dark) | `border-primary` = primary-300, 7.33:1 on `bg-surface`; in light it equals the fill | D-F12: `bg-primary` is 1.72:1 on a dark card |
| 3 | Unchecked edge | Neutrals300 (1.52:1) | `border-strong` (5.03:1 light) | WCAG 1.4.11 (audit 8.1 #36) |
| 4 | Unchecked hover | `Primary50` fill + Primary edge | edge `border-primary`, fill unchanged | D-C2 (Carbon: hover is pointer feedback only) |
| 5 | Checked hover | same as checked | `bg-primary-hover` fill | D-C2, same as Button, Switch |
| 6 | Focus | 3px `#D7D3F4` spread ring + Primary200 edge | 2px `border-focus` outline, 2px offset, drawn by the native input that lies exactly over the box; edge unchanged | DESIGN.md focus rule (audit 8.1 #37) |
| 7 | Disabled unchecked | Neutrals100 fill, Neutrals200 edge | `bg-subtle` + `border-strong-disabled` | brief §6; decorative (exempt) |
| 8 | Disabled checked | Neutrals100 fill, Neutrals200 tick (1.13:1, state lost) | `bg-primary-disabled` + `text-on-primary-disabled` tick + `border-strong-disabled` edge | D-C6: ticked and empty stay apart when disabled |
| 9 | Error | none | `border-error` edge (unchecked and checked), `aria-invalid`; message above the row (single) or under the group hint (group) | audit §8 #20, D-F2, D-C4 |
| 10 | Indeterminate | hidden property, never true | `checked="indeterminate"`: white bar (box minus 2 x `space-4`, `selection-mark-width` thick), native `indeterminate` (mixed) | brief §5, benchmark §3.5 |
| 11 | Tick | remote `check` icon, stroke 1.67 / 2.0 | drawn tick, `selection-mark-width` (2), inset `space-2` (12 in 16, 16 in 20) | audit §8 #31; no Iconsax bare tick |
| 12 | Radius | sm 4, md 6 | `radius-sm` 4 at both sizes | DESIGN.md radius table (6 is off the scale) |
| 13 | Label | 14/20 500 and 16/24 500, `Base/Base Black` | `caption-medium` (sm) / `content-accent` (md), `text-primary` | same values, tokens by role |
| 14 | Supporting text | `text-muted` in the brief | `caption-regular` `text-secondary` | DESIGN.md colour roles: "descriptions" are `text-secondary` (same call as Switch DIFF #15) |
| 15 | Row target | box + label, gaps 12 / 16 between options as margins | whole row is a `<label>`, at least `control-md-height` (40) tall at both sizes, rhythm from row padding (`space-8`), no gaps between targets | D-C3 / D-F11 (X12) |
| 16 | Unlabelled checkbox | none | 40 x 40 target with the box centred (table rows, `aria-label`) | D-F11 for table rows |
| 17 | Group | none | `CheckboxGroup` on the RSSB `Fieldset`: legend, hint, error above the options, "(required)" / "(optional)" on the legend only, `size` and `name` passed down, `orientation` | D-C4 |
| 18 | Exclusive option | none | `exclusive` on one option: shown last after "or" (`orText`), clears the others and is cleared by them | D-C5 (GOV.UK) |
| 19 | Required single checkbox | none | native `required` + `aria-required`, "(required)" after the label; no "(optional)" on a single checkbox | D-F3 adapted: an unticked box is always a valid answer unless required |
| 20 | `Checked=Default` (toggle) and `Focused/Active` (radio) values in one set | | separate components | audit §8 #20 |
| 21 | Dark theme | none | every state, both themes (figma-vs-code.png, last panel) | |

Known, flagged to the lead (not changed: shared tokens):

- Light, checked + hover: the `border-primary` edge (primary-600) stays while the fill darkens to `bg-primary-hover` (primary-700), so a 1px lighter rim shows during hover. Switch solved the same with `border-switch-on` (transparent in light, primary-300 in dark), whose note says "Switch only". Widening it (or a `border-selection-on` pair) to checkbox and radio would remove the rim.
- Light, disabled checked: `border-strong-disabled` (neutral-200) draws a faint grey rim around the `bg-primary-disabled` fill; `border-switch-on-disabled` would remove it. In dark the same token gives the faded box its visible edge.

## Screenshots in this folder

| File | Shows |
|---|---|
| `figma-vs-code.png` | Figma vs code, overlay, and dark |
| `page-desktop-light.png`, `page-desktop-dark.png` | The docs page at 1440 (top) |
| `page-mobile-light.png`, `page-mobile-dark.png` | The docs page at 390 (top) |
| `states-light.png`, `states-dark.png` | The States example (unchecked, checked, indeterminate x default, focus-visible, error, disabled) |
| `fixtures-light.png`, `fixtures-dark.png` | Every size x state on the fixtures page |
| `mobile-long-labels-light.png`, `mobile-long-labels-dark.png` | Kinyarwanda and French labels wrapping at 390 |
| `roster-light.png`, `roster-dark.png` | Select all over rows in the employer table |
