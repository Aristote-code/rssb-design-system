# Switch: code vs Figma, every intentional difference

Internal review file. Figma source: `306:75843` "Checkbox" set (DRAFT - SANDRA), `Type=Toggle` (sm `441:14142` / `441:14141`, md `441:14429` / `441:14423`); meaning of the states from Eric's docs `1454:27272`. UX authority: `audit/benchmarks/toggle.md` and `audit/benchmarks/DECISIONS-forms.md` (D-F11, D-F12, D-W1 to D-W5).

Comparison image: [figma-vs-code.png](figma-vs-code.png) (Figma at 2x | code light at 2x | code at 50% over Figma | disabled, dark and dark disabled, which Figma does not have). The overlay shows the geometry matches: track 32 x 16 and 40 x 20, thumb 12 and 16, thumb inset 2, thumb at the start when off and at the end when on.

| # | What | Figma | Code | Why |
|---|---|---|---|---|
| 1 | State names | `Checked=Default` with `Focused/Active` (= on) and `Disabled` (= off) | `checked` true / false, plus hover, pressed, focus-visible, disabled and loading | Figma's names are wrong (brief §9.1; Eric's docs place them under Switch On / Switch Off) |
| 2 | Off track | Primary50 fill, 1.20:1 against white | `bg-surface` + 1px `border-strong` edge (5.03:1 light, 6.14:1 dark on `bg-surface`) | WCAG 1.4.11; D-W2 (outlined off, never confusable with disabled) |
| 3 | Off thumb | White with a Primary100 0.75px ring and a 17% indigo shadow | `icon-default`, no ring, no shadow | The white thumb on Primary50 is 1.20:1 (the off state was invisible); 0.75px strokes removed (audit §8 #31) |
| 4 | On track | Primary50 fill | `bg-primary` + `border-switch-on` edge (transparent in light, so the fill runs edge to edge at 9.33:1 on white; primary-300 in dark, 5.75 to 8.32:1 against dark surfaces, where `bg-primary` alone is 1.35 to 1.95:1). Hover and pressed keep the edge | D-W1, D-F12; round 2: `border-primary` in light drew a lighter rim around the hover fill |
| 5 | On thumb | Primary dot | White (`text-on-primary`, 9.33:1 on `bg-primary`) | D-W1: one "on" look shared with checked checkbox and radio |
| 6 | Tick in the on thumb | none | `bg-primary` tick, `selection-mark-width` (2px) stroke; hover `bg-primary-hover`; disabled `bg-primary-disabled` | Benchmark §3.1 change: state not by position and colour alone (Carbon small toggle, Material 3) |
| 7 | Hover | Eric's "On Hover" looks like Default | off: edge `border-primary`; on: fill and tick `bg-primary-hover`; on the whole row | D-W1, D-W2; D-W4 token widening (already in tokens.json) |
| 8 | Focus | Eric's "Focused" looks like off | 2px `border-focus` outline, 2px offset, around the track | DESIGN.md focus rule |
| 9 | Disabled | Not offered (the name was used for "off") | off: `bg-subtle` + `border-strong-disabled` + `icon-disabled` thumb; on: `bg-primary-disabled` + `border-switch-on-disabled` edge (transparent in light, disabled-grey in dark) + `text-on-primary-disabled` thumb with a `bg-primary-disabled` tick; text `text-neutral-disabled` | Brief §6; round 2: the off thumb now fades in light (`icon-disabled`, 3.46:1 vs 5.03:1 enabled) and the light disabled-on track has no grey rim; the dark edge keeps the faded track visible |
| 10 | Loading | none | `loading` prop: aria-busy, focus kept, presses ignored, position kept, no spinner | D-W5, brief §3 |
| 11 | Pressed | none | Same look as hover; the switch changes on release | No pressed token is widened to the switch (D-W4 lists hover and disabled only) |
| 12 | Radius | 100 hard-coded | `radius-full` | audit §8 #14 |
| 13 | md frame | 40 x 32 variant around a 40 x 20 track | 40 x 20 track; the row is at least 40 tall (`control-md-height`) at both sizes | D-F11 |
| 14 | Label | "Mark all as read" 14/20 500, after the switch | md `content-accent` (16/24), sm `caption-medium` (14/20), `text-primary`; at the start in settings rows (`labelPosition="start"`, default), after the switch only inline (`"end"`) | D-W3; brief §4 |
| 15 | Supporting text | Present in the label row | `description`: `caption-regular` `text-secondary`, `space-4` under the label | DESIGN.md colour roles: "Supporting copy, descriptions" are `text-secondary` (the brief said `text-muted`; DESIGN.md wins) |
| 16 | Label to switch gap | 8 (sm), 12 (md) | `space-8` (sm), `space-12` (md) | Same values, now tokens |
| 17 | Component | Lives inside the "Checkbox" set | Own component `Switch` | Different role (acts at once) |
| 18 | Check circle (`307:76664`) | 8 checked-only variants | No component: `<Icon name="tick-circle" />` with a word | Brief §1a; benchmark §5.2 |
| 19 | Dark theme | none | Every state, both themes (`state-grid-md-light-dark.png`) | |

## Screenshots in this folder

| File | Shows |
|---|---|
| `figma-vs-code.png` | Figma vs code, overlay, and the states Figma lacks |
| `state-grid-md-light-dark.png` | md off and on: default, hover, focus-visible, disabled, light and dark, at 4x |
| `states-grid-light.png`, `states-grid-dark.png` | The docs States example (default, focus-visible, disabled, loading) |
| `sizes-light.png`, `sizes-dark.png` | sm and md, off and on |
| `settings-list-light.png`, `settings-list-dark.png` | The settings card example at 1440 |
| `mobile-settings-list-*.png`, `mobile-long-labels-*.png`, `mobile-fixtures-long-*.png` | 390 wide: settings card, Kinyarwanda and French labels wrapping |
| `page-desktop-*.png` | Top of the docs page |

## Round 2 (review fixes): before and after

| Item | Before | After |
|---|---|---|
| Disabled off thumb, light | `text-neutral-disabled` neutral-500 `#637083`, 4.78:1 on `bg-subtle` (same grey as the enabled thumb, 5.03:1) | `icon-disabled` = disabled-grey `#868686`, 3.46:1 on `bg-subtle` (chroma 0) |
| Disabled off thumb, dark | `text-neutral-disabled` disabled-grey, 4.41:1 | `icon-disabled` disabled-grey, 4.41:1 (unchanged value; enabled 6.14:1) |
| On edge, light | `border-primary` primary-600: invisible at rest, a lighter 1px rim around `bg-primary-hover` | `border-switch-on` transparent: no rim at rest, hover or press; the fill is the boundary, 9.33:1 on white |
| On edge, dark | `border-primary` primary-300, 8.32 / 7.33 / 5.75:1 | `border-switch-on` primary-300, same values |
| Disabled on edge, light | `border-strong-disabled` neutral-200: a grey rim around the lavender fill | `border-switch-on-disabled` transparent |
| Disabled on edge, dark | `border-strong-disabled` disabled-grey | `border-switch-on-disabled` disabled-grey (same value) |
| Disabled on tick | `bg-primary-disabled` | unchanged: `icon-disabled` on the dark disabled thumb (also disabled-grey) would be 1:1 |
| Fade rule (check:contrast) | a disabled fill had to have no more contrast than the enabled one, so `bg-subtle` (1.05:1) beside `bg-surface` (1.00:1) failed | quiet-fill rule: both fills neutral and the disabled one under 1.1:1 against each surface also passes |
| DESIGN.md | "Toggle" listed as not in the system | `_planned.json` names it Switch; listed as in progress |

Known tool limit: `check:contrast` reads 8-digit hex without alpha, so its light `onEdge` rows compare black (21:1). The light boundary is the fill; `switch.test.mjs` checks in the browser that the light edge is transparent (also disabled) with the fill at least 3:1 on the page, and that the dark edge is at least 3:1.
