# Brief: Switch (Figma "Toggle"), and Figma "Check circle"

A switch turns one setting on or off and the change applies at once: "SMS reminders", "Show paid contributions", "Two-step sign-in". Code name `Switch` (the APG and HTML term; "Toggle" in Figma, "toggle (also called a switch)" in Eric's docs). Shared rules: [README-forms.md](README-forms.md) §8.

## 1. Sources

| Node | What | Role |
|---|---|---|
| `306:75843` "Checkbox" set (DRAFT - SANDRA), `Type=Toggle`: 4 variants, all `Checked=Default`: sm `Focused/Active` `441:14142`, sm `Disabled` `441:14141`, md `Focused/Active` `441:14429`, md `Disabled` `441:14423` | Only toggle set | **Wins for sizes and parts** |
| Tracks `440:34794` (sm 32x16), `441:14433` (md 40x20), radius 100, fill Primary50; thumbs `440:34795` (12, Primary, right), `440:34801` (12, white, left), `441:14434` (16), `441:14428` (16); thumb stroke Primary100 0.75px, shadow `#3725C7` 17% | Parts | measurements |
| Label `440:34790` "Mark all as read" 14/20 500; supporting `440:34791` | Label row | anatomy |
| `1454:27272` "Design/System/Toggle" (DRAFT - ERIC), on the copy `1346:16947`: "Switch Off" `1454:27293` / "Switch On" `1454:27296`; sizes "32/16px" `1454:27313`, "40/20px" `1454:27319`; states Default `1454:27334`, On Hover `1454:27337`, Active `1454:27340`, Focused `1454:27343`, Disabled `1454:27346` | Documentation | **Settles the meaning**: Sandra's `Focused/Active` is "on" and her `Disabled` is "off" (Eric places the `Disabled` instance `1346:17200` under "Switch Off" and `Focused/Active` `1346:17188` under "Switch On"). Values lose (instances only) |
| `Type=Check circle`, 8 variants, `Checked=True` only: sm Default `307:76664` … md Hover `307:76732`; check `306:74835` white on Primary | A filled indigo circle with a white tick | **Not a control** (see §1a) |

### 1a. Figma "Check circle"

Every variant is `Checked=True`; there is no unchecked look, so it cannot be operated (audit §6.4, §8 #20). It is a **status mark** ("this step is done", "this card is selected"), not an input. Decision: no component. Where a done/selected mark is needed, use `<Icon name="tick-circle" />` (Iconsax linear) in `text-success` with a text label ("Paid") or in `text-link` for a selected card, sized by the Icon rules. A selectable card is a future component (a radio or checkbox inside a card) and gets its own brief. The Figma pair white on Primary 9.33:1 (8.1 #50) stays available as `text-on-primary` on `bg-primary` if the user wants the filled look (open question 2).

## 2. Anatomy

```
<label row>  Label text                [ (o)— ]      or  [ —(o) ]  Label
             Supporting text            track + thumb
</label>
```

| Part | Code name |
|---|---|
| Control | `<button role="switch" aria-checked>` |
| Track | `track` |
| Thumb | `thumb` |
| Label | `label` / `children` (required) |
| Supporting text | `description` |
| Label side | `labelPosition` |

## 3. Props / variants

| Prop | Values | Default |
|---|---|---|
| `size` | `"sm" \| "md"` | `"md"` |
| `checked`, `defaultChecked` | `boolean` | `false` |
| `onCheckedChange` | `(checked: boolean) => void` | – |
| `label` | `string` | required |
| `description` | `string` | – |
| `labelPosition` | `"start" \| "end"` | `"start"` in settings lists (label left, switch right-aligned); `"end"` inline |
| `disabled` | `boolean` | `false` |
| `loading` | `boolean` | `false`: while the change is saved, `aria-busy`, thumb shows no spinner, input ignored (see §7) |

## 4. Sizes

| | `sm` | `md` (default) |
|---|---|---|
| Track | `switch-sm-width` 32 × `switch-sm-height` 16 **(proposed)** | `switch-md-width` 40 × `switch-md-height` 20 **(proposed)** |
| Track radius | `radius-full` | `radius-full` |
| Track border | `border-width` (inside) | `border-width` |
| Thumb | track height − 2 × `space-2` = 12 | 16 |
| Thumb inset | `space-2` | `space-2` |
| Thumb radius | `radius-full` | `radius-full` |
| Switch to label | `space-8` | `space-12` |
| Label | `caption-medium` | `content-accent` |
| Supporting | `caption-regular` | `caption-regular` |
| Hit area | whole row; the switch itself padded to at least `space-24` tall | whole row |
| Thumb travel | `duration-fast`, `ease-standard`; jumps under reduced motion | |

## 5. States

| State | Figma | Code |
|---|---|---|
| Off | `Disabled` (misnamed) | yes |
| On | `Focused/Active` (misnamed) | yes |
| Hover | Eric's docs show "On Hover" (same look) | off: border `border-primary`; on: no change |
| Focus | Eric's "Focused", same look as off | outline around the track |
| Disabled (off, on) | none (the name was used for "off") | added |
| Loading (saving) | none | added, see §7 |
| Error | none | not offered: a switch applies at once; a failed save reverts and says so in a status message |

## 6. Colour per state

| State | Track fill | Track border | Thumb |
|---|---|---|---|
| Off | `bg-surface` | `border-strong` | `icon-default` |
| Off hover | `bg-surface` | `border-primary` (proposed) | `icon-default` |
| On | `bg-primary` | `border-primary` (proposed) | `text-on-primary` |
| On hover | `bg-primary-hover` | `border-primary` | `text-on-primary` |
| Focus | + `border-focus` outline, offset `focus-ring-offset` | | |
| Disabled off | `bg-subtle` | `border-strong-disabled` | `text-neutral-disabled` |
| Disabled on | `bg-primary-disabled` | `border-strong-disabled` | `text-on-primary-disabled` |
| Label / supporting | `text-primary` / `text-muted`; disabled `text-neutral-disabled` | | |

`bg-primary-hover`, `bg-primary-disabled` and `text-on-primary-disabled` are Button tokens (DESIGN.md: Button state tokens belong to Button). Using them for the switch needs their usage widened; flagged in §10 rather than proposing look-alike tokens.

| Pair | Light | Dark | Target | Result |
|---|---|---|---|---|
| Off track edge `border-strong` on surface | 5.03 | 4.81 (raised) | 3 | pass |
| Off thumb `icon-default` on `bg-surface` | 5.03 | 6.14 (neutral-800) | 3 | pass |
| On track `bg-primary` against the page | 9.33 on white | **1.35 to 1.95** on dark surfaces | 3 | fails in dark, so the on track also carries `border-primary` (primary-300: 5.75 on neutral-700, 7.33 on neutral-800) |
| On thumb `text-on-primary` on `bg-primary` | 9.33 | 9.33 | 3 | pass |
| Disabled on thumb on `bg-primary-disabled` | 3.53 | 4.35 | 3 (disabled) | pass |

Figma pairs replaced: track Primary50 on white 1.20:1 (both states), off thumb white on Primary50 1.20:1 (state not perceivable), thumb ring Primary100 0.75px 1.45:1 (8.1 #46). The on thumb Primary on Primary50 (7.80) passed, but the off state did not, so both change.

## 7. Behaviour and accessibility

- Pattern: WAI-ARIA APG **Switch** (`role="switch"`, `aria-checked="true|false"`). A `<button>` (not a checkbox) so Enter works as well.
- Keyboard: Tab to focus; Space and Enter toggle.
- Label: the visible label names the setting, not the state ("SMS reminders", not "On"); linked by `aria-labelledby`; supporting text by `aria-describedby`. The state is read from `aria-checked`; the switch shows no "On/Off" text, so nothing to translate inside it.
- Applies at once. If the change is saved to the server: set `loading` (the switch keeps the new position, `aria-busy="true"`, ignores further presses), then on failure flip back and announce "Could not turn on SMS reminders. Try again." in a `role="status"` region. Never use a switch inside a form that has a Submit button: use a Checkbox there.
- Long translated labels wrap; the switch stays top-aligned to the first line (`space-2` offset at md: 20 track in a 24 line).

## 8. Content

| Label | Supporting text |
|---|---|
| SMS reminders | We text you 3 days before your contribution is due |
| Show paid contributions | – |
| Two-step sign-in | Ask for a code sent to +250 788 ••• 245 each time you sign in |

## 9. Figma differences

| # | What | Figma | Code | Reason |
|---|---|---|---|---|
| 1 | States | `Checked=Default` with `Focused/Active` (= on) and `Disabled` (= off) | `checked` true/false × default, hover, focus, disabled | audit §8 #20 ("no on/off"); Eric's docs `1454:27293`/`1454:27296` |
| 2 | Track | Primary50 in both states, 1.20:1 | off: `bg-surface` + `border-strong`; on: `bg-primary` + `border-primary` | 1.4.11 non-text contrast |
| 3 | Thumb | off white with Primary100 0.75px ring and shadow; on Primary | off `icon-default`, on `text-on-primary`, no ring, no shadow | 8.1 #46; audit §8 #31 (0.75 stroke) |
| 4 | Radius | 100 hard-coded | `radius-full` | audit §8 #14 |
| 5 | md frame | 40x32 variant holding a 40x20 track (`441:14429`) | 40x20 track, row height from the label | construction |
| 6 | Disabled | used as "off" | real disabled state for off and on | |
| 7 | Lives in the "Checkbox" set | own component | different role |
| 8 | Check circle | 8 checked-only variants | no component; `tick-circle` icon | §1a |
| 9 | Dark | none | §6 | D2 |

## 10. Open questions

1. **Button state tokens on the switch.** The on-hover and disabled-on looks reuse `bg-primary-hover`, `bg-primary-disabled` and `text-on-primary-disabled`, which DESIGN.md reserves for Button. Widen those usage notes to "primary-filled controls" (this brief's assumption), or drop on-hover and give the switch its own disabled tokens?
2. **Check circle.** Confirm it is a status mark (no component), or is a selectable card with a filled check circle wanted now?

## 11. Renders

- Set, toggles at the bottom (on above, off below; sm left, md right), check circles above them: [shots/306-75843@2x.png](shots/306-75843@2x.png)
- Eric's toggle docs (types, sizes, states, anatomy): [shots/1454-27272@2x.png](shots/1454-27272@2x.png)
