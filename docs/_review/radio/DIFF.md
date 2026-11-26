# Radio: code vs Figma, every intentional difference

Internal review file. Figma source: `306:75843` "Checkbox" set (DRAFT - SANDRA), `Type=Radio` (16 variants); state names and the definition text from Eric's docs `1454:26904`. UX authority: `audit/benchmarks/radio.md` and `audit/benchmarks/DECISIONS-forms.md` (D-F1 to D-F12, D-R1 to D-R5, D-S4).

Comparison image: [figma-vs-code.png](figma-vs-code.png) (Figma at 2x | code light at 2x | code at 50% over Figma | code dark, which Figma does not have). Rows: default, hover, focus-visible, disabled; columns: sm not chosen, sm chosen, md not chosen, md chosen. The overlay shows the geometry matches: circles 16 and 20, centred on the same points.

| # | What | Figma | Code | Why |
|---|---|---|---|---|
| 1 | Chosen look | `bg-primary-subtle` (Primary50) fill, indigo edge, indigo dot | Solid `bg-primary` circle, `text-on-primary` (white) dot, `border-primary` edge (the fill's own colour in light; primary-300 in dark) | D-F12, D-R1: one "on" look shared with the checked checkbox and the on switch; benchmark §4 (a tint must not be the only change) |
| 2 | Dot | 6 (sm), 8 (md) | 6 (sm), 10 (md): inset `border-width` + `space-4` | Token-derived (brief §9.3); same ring of fill around the dot at both sizes |
| 3 | Missing variant | sm has no chosen + Default (`Focused/Active` stands in) | Full matrix: sm and md, chosen and not, every state | Brief §9.1 |
| 4 | Empty edge | Neutrals300, 1.52:1 on white | `border-strong` (5.03:1 light, 6.14:1 dark on `bg-surface`) | WCAG 1.4.11 (brief §9.2) |
| 5 | Hover | Primary50 fill + indigo edge (not chosen); same as rest (chosen) | Not chosen: edge `border-primary`, no fill. Chosen: fill `bg-primary-hover`. On the whole row (circle, label, description) | D-R2, D-F12 |
| 6 | Focus | Primary50 spread ring + Primary200 edge (1.76:1) | 2px `border-focus` outline, 2px offset, around the circle (`focus-visible:focus-ring`) | DESIGN.md focus rule (brief §9.5) |
| 7 | Disabled | Neutrals200 dot on Neutrals100 (1.13:1) | Not chosen: `bg-subtle` + `border-strong-disabled`. Chosen: `bg-primary-disabled` + `border-strong-disabled` edge + `text-on-primary-disabled` dot (3.53:1 light, 4.35:1 dark). Text `text-neutral-disabled` | Brief §9.6 + benchmark §4 (same family as checkbox); the fade rule (check:contrast DISABLED FADE passes) |
| 8 | Error | none | Group-level: message under legend and hint, above the options; empty circles `border-error`; `aria-invalid` on the radiogroup and every radio | D-F2, D-F5, D-R5 (brief §9.7) |
| 9 | Radius | 8 / 10 / 100 hard-coded | `radius-full` | Brief §9.4 |
| 10 | Component | A `Type` inside the "Checkbox" set | Own components: `RadioGroup` (an RSSB Fieldset with role radiogroup) + `Radio` | Different semantics and keyboard (brief §9.8) |
| 11 | Sizes | 16 / 20 / 24 by scaling (Eric) | sm 16 / md 20 (`selection-sm-size`, `selection-md-size`); no 24 | DECISIONS token table; the row is already 40 tall at both sizes |
| 12 | Row | Circle alone or circle + label | Circle + label + optional description in one `<label>`, at least 40 tall (`control-md-height`); rhythm from row padding (`space-8`), no margins between options | D-F11 (brief §4 margins replaced) |
| 13 | Label | Not specified in the set | md `content-accent` 12 from the circle; sm `caption-medium` 8 from it; `text-primary`. Description `caption-regular` `text-secondary`, `space-4` under the label | Brief §4; DESIGN.md colour roles (descriptions are `text-secondary`) |
| 14 | Layout | not specified | Stacked by default; `orientation="horizontal"` honoured only for exactly two options without a follow-up field (24 apart), stacked below `sm` | D-R3 (the brief allowed two or three) |
| 15 | Follow-up field | none | `Radio.reveal`: one field under the chosen option, indented to the label with a `border-default` line under the circle centre; hidden + disabled (not sent) while another option is chosen | Benchmark §4 (keep, GOV.UK conditional reveal) |
| 16 | Necessity words | none | "(required)" / "(optional)" on the legend only (Fieldset) | D-F3 |
| 17 | Forced colours | n/a | The native radio is shown (`forced-colors:appearance-auto`), so the chosen state never depends on a background | Accessibility of a drawn control |
| 18 | Dark theme | none | Every state, both themes (`states-grid-*-dark.png`) | D2 |

## Known compromise

- **Light hover rim on a chosen radio.** The chosen edge is `border-primary` (as DECISIONS D-F12 and the token's own usage note say). In light it equals the fill at rest, so no rim shows; on hover the fill darkens to `bg-primary-hover` and a 1px primary-600 rim shows around it (visible only at high zoom; see `zoom-md-checked-hover-light` in the checks). The Switch solved the same problem with `border-switch-on` (transparent in light, primary-300 in dark), which is marked Switch only. Fix needs a token change: widen that token to "checked checkbox and radio" (or add `border-selection-on` with the same values) and use it here.

## Screenshots in this folder

| File | Shows |
|---|---|
| `figma-vs-code.png` | Figma vs code, overlay, and dark |
| `states-grid-md-light.png`, `states-grid-md-dark.png` | md: default, chosen, error, error + chosen, disabled, disabled + chosen, one option disabled |
| `states-grid-sm-light.png`, `states-grid-sm-dark.png` | The same at sm |
| `page-desktop-light.png`, `page-desktop-dark.png` | Top of the docs page at 1440 |
| `page-mobile-light.png`, `page-mobile-dark.png` | Top of the docs page at 390 |
| `long-labels-mobile-light.png`, `long-labels-mobile-dark.png` | Kinyarwanda and French groups wrapping at 390 |
| `size-parity-light.png` | An sm radio row (40) beside a md Button (40) |
