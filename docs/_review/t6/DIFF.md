# Button: Figma `354:1501` vs `registry/ui/button.tsx`

Image: `figma-vs-code.png` (made by `node scripts/figma-compare.mjs`). Four panels: the Figma render (`audit/shots-2/354-1501@2x.png`), the real component in the same grid (columns Default | Disabled | Hover | Selected→Focus, rows Primary S/M/L, Primary Loading, Secondary, Default/Tertiary, Outlined, Destructive; dashed = a cell Figma does not have), the code at 50% over Figma, and, for all six variants and three sizes, the states Figma does not have plus "icon" (default with a leading icon) and "icon loading" (the spinner takes the icon's place).

Figma row 8 mixes types: Tertiary Small Default (column 1), Default Small Hover (column 3) and Tertiary Small Selected (column 4). The code grid follows that: `tertiary` in columns 1 and 4, `ghost` in column 3, `ghost` in rows 9 and 10.

## Variant mapping

| Figma `Type` | Code `variant` | Notes |
|---|---|---|
| Primary | `primary` | |
| Secondary | `secondary` | |
| Outlined | `outline` | |
| Default | `ghost` | T4: `Type=Default` → Ghost. Neutral label (`text-primary`), Figma's hover turns it indigo, no fill. |
| Tertiary | `tertiary` | Its own variant (user decision, round 2). Figma's Tertiary and Default are identical in every value read from the cached REST JSON (see below), so Tertiary takes the distinction its name implies: the third step of the brand ladder after Primary and Secondary, an **indigo label** with no fill (`text-on-secondary`), tinted on hover (`bg-primary-subtle`) and pressed (`bg-primary-subtle-pressed`). Figma's Tertiary Default label is black; this is the one deliberate departure. |
| Destructive | `destructive` | Outlined red, as in Figma (not a filled red button). |
| none | `destructive-confirm` | Added in T8 (user decision 2026-11-25; Button flag B2 in `audit/benchmarks/DECISIONS-forms.md`): solid red fill (`bg-error`), white label (`text-on-error`), for the last step of a destructive confirmation only. Not in Figma. |

### Figma Tertiary vs Default, as read (cached REST, `audit/raw/rest/nodes-components-a.json`)

| Property | Tertiary S Default `354:1619` | Default M Default `354:1634` | Tertiary S Selected `354:1629` | Default M Selected `354:1644` |
|---|---|---|---|---|
| Fill | none (variant fill white, hidden) | none (same) | `#F2F4F7` (Neutrals100) | `#F2F4F7` |
| Stroke | none | none | 1px `#E4E7EC` (Neutrals200) | 1px `#E4E7EC` |
| Label | `#10161D` (Base Black), 14/20 700 | `#10161D`, 14/20 700 | `#3725C7` (Primary), 14/20 700 | `#3725C7`, 14/20 700 |
| Effects | drop shadow 0 1 2 `#101828` 5% | same | spread-3 ring `#EBEEF5` + the same shadow | same |
| Radius, padding, gap | 8; 16 / 8; 8 | same | same | same |

A deep diff of the two JSON nodes (ids, names and positions removed) differs only in `layoutSizingVertical` (HUG vs FIXED), a construction setting with no visual effect. Tertiary has no Hover of its own: `354:1624`, which sits in the Tertiary row, is `Type=Default, Size=Small, State=Hover` (label `#3725C7`, no fill), and there is no Tertiary Medium or Large.

## Intentional differences, with the reason

| # | What | Figma | Code | Reason |
|---|---|---|---|---|
| 1 | Heights | S 36, M 40, L 44 / 52 / 56 by type and state | S 36, M 40, L 48 for every variant and state | Decision D4; audit 8 #15, recheck B1. In the overlay the Large rows differ by 4–8px. |
| 2 | Large label | 16/20 on Primary only, 14/20 on the other types | 16/24 bold on every Large | Token `button-lg-label`; recheck B4. In the overlay the Secondary/Ghost/Outline/Destructive Large labels are 2px bigger. |
| 3 | Padding x | 16, but 14 on 8 Hover/Outlined variants (width 106 vs 110) | 16 from the edge on every variant and state (15 padding + 1px inside border) | recheck B2, B3. Fixes the 2px label jump on hover; visible in the Outlined overlay rows. |
| 4 | Gap | 10 on Primary S Default and S Disabled, 8 elsewhere | 8 | recheck B5, 4px grid. |
| 5 | Focus | "Selected": 3px spread ring `#D7D3F4` / `#EBEEF5` / `#FEE7E7` (1.16–1.45:1), and on Primary and Ghost the fill also changes | `State=Selected` becomes focus-visible: 2px outline in `border-focus`, 2px offset, fill unchanged | audit 8 #21: the ring failed 3:1. New ring 9.33:1 on white (light), 8.32:1 on the dark page. On Primary light the ring is the fill colour, so the 2px gap (page colour, 9.33:1 to the fill) separates them. |
| 6 | Destructive label | `#F20D0D` (4.34:1 on white, 3.92:1 on hover fill) | `text-error` = error-700 (6.28:1, 5.68:1) | audit 8.1 #1, #2. Border stays error-600 (`border-error`, 4.34:1, a mark not text). |
| 7 | Outlined border | Neutrals200 `#E4E7EC` (1.24:1), plus a double stroke on S Default | `border-strong` = neutral-500 (5.03:1), one stroke | audit 8.1 #41, recheck B8. |
| 8 | Loading | Primary only; spinner hidden behind a boolean; label turns Primary300 (4.26:1) | Every variant and size: a 16/20px spinner before the label with the normal gap, label unchanged (full contrast), `aria-busy`, focusable, clicks ignored. With a `leadingIcon` the spinner takes its place, so the width holds; without one the button grows by spinner + gap (measured: 28px at md). Icon-only buttons swap the icon for the spinner | Spinner + label as Figma shows (user decision, round 2); audit 8.1 #4 (pale label), 8 #18, recheck B7. |
| 9 | Disabled | Primary only: Primary500 fill, Neutrals200 label | Every variant, a faded version of its own colours: Primary `bg-primary-disabled` (primary-400 light, primary-800 dark) + `text-on-primary-disabled`; Secondary `bg-secondary-disabled` + `text-link-disabled`; Tertiary `text-link-disabled`; Outline `text-neutral-disabled` + `border-strong-disabled`; Ghost `text-neutral-disabled`; Destructive `text-error-disabled` + `border-error-disabled`. No hover or pressed change, `cursor: not-allowed` | User decision, round 2 (Figma's Primary500 tint as the model). Primary is one step fainter than Figma's Primary500, which was too close to the enabled Primary600 to read as inactive. Every disabled label is at least 3:1 on its fill (checked). In dark, disabled labels use three muted tones (`disabled-grey`, `disabled-indigo`, `disabled-red`) so no disabled label, border or fill is more saturated (OKLCH chroma) or higher in contrast than its enabled counterpart (round 3; checked by `check:contrast`). |
| 10 | Pressed | none | Every variant: Primary `bg-primary-pressed`; Secondary `bg-primary-subtle`; Tertiary `bg-primary-subtle-pressed`; Outline `bg-muted-hover`; Ghost `bg-muted` + `text-link`; Destructive `bg-error-subtle-pressed` + `text-error-pressed` | audit 8 #19. New tokens listed in `tokens/PROPOSALS.md` §9. |
| 11 | Secondary label and fill | label Primary600 on Neutrals100; hover fill Neutrals200 | Light: same values (`text-on-secondary` = primary-600 on `bg-secondary` = neutral-100), hover label `text-on-secondary-hover` (primary-700). Dark: fill neutral-600 with a primary-100 label (5.83:1), hover neutral-700 | User decision, round 2: dark Secondary must not look disabled (it was neutral-700 with primary-300). Light differs only in the one-step darker hover label. |
| 12 | Shadow | `Shadow/xs` (remote library style) on most variants | none | Not tokenised in T5 (open question from T5). Visible only as a 1px soft edge. |
| 13 | Icons | `arrow-right` (remote component), spinner frame 24px at half pixels | `leadingIcon` / `trailingIcon` slots, 16 (sm) / 20 (md, lg) icon box; iconOnly square buttons | Tokens `button-*-icon`; recheck B7, B10. |
| 14 | Dark theme | none | Every state has a dark value | Decision D2 (proposed). |
| 15 | Motion | none | 150ms colour transition, off under prefers-reduced-motion; spinner spins only without reduced motion | New tokens `duration-fast`, `ease-standard`. |
| 16 | Solid red confirm button | none (Destructive is outlined only) | `variant="destructive-confirm"`: light `bg-error` error-700 / hover error-800 / pressed error-900 / disabled `disabled-red` (round 2; was error-500, as saturated as the enabled fill), white label (6.28, 11.37, 16.12, 3.77:1); dark error-800 / error-900 / error-900 / `disabled-red-dark` with `disabled-grey` label (11.37, 16.12, 16.12, 3.45:1). Same sizes, radius, focus ring and loading as every variant. Outlined `destructive` unchanged | User decision (T8). Light error-600 (Figma Error) gives white only 4.34:1. In dark, error-700 leaves the focus ring at 2.87:1 on the fill, so the fill starts one step darker and hover and press darken; the red scale has no third dark step, so dark hover and pressed share error-900. Tokens in `tokens/PROPOSALS.md` §12. |
| 18 | Destructive disabled (light) | Error200 border, no disabled label in Figma | `text-error-disabled` and `border-error-disabled` = `disabled-red` `#ad7573` (were error-500 label 3.47:1 and error-200 border 2.01:1); label 3.77:1, border 3.77:1 on white, chroma 0.071 against the enabled 0.207 (label) and 0.245 (border). Dark unchanged | T8 round 3: the faded-disabled rule now holds in light too; error-500 was as saturated as the enabled error-700 label. |
| 17 | Height tokens | `button-*-height` | `button-*-height` alias `control-*-height` (same 36 / 40 / 48) | T8: one source of control heights for Button and the form controls. The size spec chips now name `control-sm-height` for sm. |

## Everything else matches

- **Colours** (light, default and hover): Primary `#3725C7` / hover `#2C1E9F`, white label; Secondary fill `#F2F4F7` / hover `#E4E7EC`, label `#3725C7`; Ghost (Default) label `#10161D` / hover `#3725C7`, no fill; Outlined fill white, label `#10161D`, hover fill `#F2F4F7`; Destructive no fill, hover fill `#FCF1F1`, border `#F20D0D`. Tertiary: no fill and the same type and spacing; label indigo instead of black (row above). Compared by eye in the overlay panel and by token value.
- **Radius** 8 at every size (`button-radius`).
- **Type**: DM Sans Bold 700, 14/20 on S and M (Figma 14/20 700).
- **Padding** 16 left and right, label centred in a fixed height; Small and Medium widths 110 in Figma vs 111.1 in code (the 1.1px is the browser's DM Sans rendering of "Button Text", not spacing).
- **Gap** 8, **sizes S 36, M 40** identical to Figma.

## Measured in the browser (production build)

- Heights for all seven variants (six until T8): sm 36, md 40, lg 48 in default, hover, focus, pressed, disabled and loading (`figma-compare.mjs` and `test-button.mjs`).
- Loading with a leading icon keeps the default width for every variant and size; without one it is the default width plus the spinner box and the gap (`figma-compare.mjs`: both true for all 6 variants × 3 sizes).
