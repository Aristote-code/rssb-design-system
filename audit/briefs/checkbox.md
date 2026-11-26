# Brief: Checkbox and checkbox group

A box the person ticks: one on its own for a yes/no agreement ("I confirm these details are correct"), or several in a group to pick any number ("Which benefits do you want to claim?"). Shared rules: [README-forms.md](README-forms.md) (§8 for selection controls).

## 1. Sources

| Node | What | Role |
|---|---|---|
| `306:75843` "Checkbox" set (DRAFT - SANDRA, in frame `305:73891`), `Type=Checkbox`: 16 variants. Properties `Checked` (False, True, Default), `Size` (sm, md), `State` (Default, Hover, Focused, Disabled, Focused/Active); booleans `Show Label`, `Show Support Text` | Published draft; the only full checkbox set | **Wins.** Canonical page CHECK BOX & TOGGLES `20:22` is empty; the canonical Input nests this set (`306:75002`, recheck C8) |
| Variants used: unchecked sm Default `306:75098`, Hover `306:75074`, Focused `306:75026`, Disabled `306:75050`; checked sm Default `306:75002`, Hover `306:74978`, Focused `306:74930`, Disabled `306:74954`; md unchecked `306:75110`, md checked `306:75014` | | measurements |
| `306:74839` `_Checkbox base` (nested, has `Indeterminate`, always False); check icon `306:74835` (remote `check`, stroke 1.67 / 2.0) | Box and mark | measurements |
| Label text `306:75102` "Remember me" 14/20 500; supporting `I375:4496;306:75007` "Save my login details for next time." 14/20 400 | Label row | anatomy |
| `1428:14178` "Design/System/Checbox" (DRAFT - ERIC): docs built on a copy of the set, `1346:16947`. States section `1453:14069` (Default, On Hover, Active, Focused, Disabled); sizes `1453:14079` (16, 20, 24 by scaling instances); 32px demo `1454:26822` | Documentation of a copy | Loses as a source of values (instances scaled by hand: strokes 1.25 and 1.5, labels 17.5/25 and 21/30). **Its definition text is used** ("allows users to select one or multiple options from a set") |

## 2. Anatomy

```
<label row>                                       whole row is the hit area
  <span box> ✓ </span>   Label text
                         Supporting text          optional
</label>

<fieldset group>
  <legend>Group question (required)</legend>
  <p>Group helper</p>
  [danger] Group error
  <Checkbox/> <Checkbox/> <Checkbox/>
</fieldset>
```

| Part | Code name |
|---|---|
| Native input (visually hidden, still focusable) | `<input type="checkbox">` |
| Box | `box` (drawn) |
| Mark | tick, or a bar when indeterminate (drawn by the component; Iconsax has no bare check) |
| Label | `children` or `label` |
| Supporting text | `description` |
| Group | `CheckboxGroup` (`legend`, `description`, `error`, `required`, `value[]`, `onValueChange`, `name`, `orientation`) |

## 3. Props / variants

`Checkbox`

| Prop | Type / values | Default |
|---|---|---|
| `size` | `"sm" \| "md"` | `"md"` |
| `checked`, `defaultChecked` | `boolean \| "indeterminate"` | `false` |
| `onCheckedChange` | `(checked) => void` | – |
| `label` (or `children`) | `string` | required (or `aria-label` in a table row) |
| `description` | `string` | – |
| `error` | `string` (single checkbox) / `boolean` (in a group: the group shows the message) | – |
| `required`, `disabled` | `boolean` | `false` |
| `name`, `value` | native | – |

`CheckboxGroup`: `legend` (required), `description`, `error`, `required`, `size` (passed down), `orientation` `"vertical" | "horizontal"` (default `"vertical"`), `value`, `defaultValue`, `onValueChange`, `name`.

No `lg`: a 24px box (Eric's "Large") is a scaled instance, not a variant; `md` already gives a 24px-tall row. Size parity does not apply to the box; in a `sm` toolbar or table use `size="sm"`.

## 4. Sizes

| | `sm` | `md` (default) |
|---|---|---|
| Box | `selection-sm-size` 16 **(proposed)** | `selection-md-size` 20 **(proposed)** |
| Box radius | `radius-sm` 4 | `radius-sm` 4 |
| Box border | `border-width` 1 | `border-width` 1 |
| Mark | tick inset `space-2` (12 in 16), stroke `selection-mark-width` 2 **(proposed)** | tick inset `space-2` (16 in 20), stroke `selection-mark-width` |
| Indeterminate bar | width box − 2×`space-4`, stroke `selection-mark-width` | same |
| Box to label | `space-8` | `space-12` |
| Label | `caption-medium` 14/20 | `content-accent` 16/24 |
| Supporting text | `caption-regular` 14/20 | `caption-regular` 14/20 |
| Label to supporting | `space-0` (line heights carry it) | `space-0` |
| Box offset from row top | `space-2` (centres on the first line) | `space-2` |
| Hit area | whole row, at least `space-24` tall | whole row (24 tall per line) |
| Between checkboxes in a group | `space-12` | `space-16` |
| Legend to first option | `space-8` (helper/error between, as README §4) | `space-8` |
| Legend type | `caption-medium` `text-secondary` like a field label; a page-level question may use a heading instead | |

## 5. States

| State | Figma (`306:75843`) | Code |
|---|---|---|
| Unchecked default | yes `306:75098` | yes |
| Unchecked hover | yes `306:75074` | yes |
| Checked default / hover | yes `306:75002` / `306:74978` (identical) | yes (hover unchanged, as Figma) |
| Focus | "Focused" ring `306:75026`, `306:74930` | focus outline around the box |
| Pressed | Eric's docs "Active" = checked hover `1453:14016` | no separate look |
| Indeterminate | property exists on `306:74839`, never True | added (a "Select all" row in a table) |
| Disabled (both) | yes `306:75050`, `306:74954` | yes |
| Error | none (audit §8 #20) | added |
| Read-only | none | not offered; show the value as text |
| `Checked=Default` value | only used by Toggle | dropped |

## 6. Colour per state

| State | Box fill | Box border | Mark | Label | Supporting |
|---|---|---|---|---|---|
| Unchecked | `bg-surface` | `border-strong` | – | `text-primary` | `text-muted` |
| Unchecked hover | `bg-primary-subtle` | `border-primary` (proposed) | – | `text-primary` | `text-muted` |
| Checked / indeterminate | `bg-primary-subtle` | `border-primary` | `border-primary` | `text-primary` | `text-muted` |
| Checked hover | same as checked | | | | |
| Focus | as the state + outline `border-focus` | | | | |
| Error (unchecked) | `bg-surface` | `border-error` | – | `text-primary` | `text-muted` |
| Error (checked) | `bg-primary-subtle` | `border-error` | `border-primary` | | |
| Disabled unchecked | `bg-subtle` | `border-strong-disabled` | – | `text-neutral-disabled` | `text-neutral-disabled` |
| Disabled checked | `bg-subtle` | `border-strong-disabled` | `text-neutral-disabled` | `text-neutral-disabled` | `text-neutral-disabled` |

| Pair | Light | Dark | Target | Result |
|---|---|---|---|---|
| Unchecked edge `border-strong` on surface | 5.03 | 4.81 (raised) | 3 | pass |
| Checked edge `border-primary` on surface | 9.33 | 5.75 (raised) | 3 | pass |
| Mark `border-primary` on `bg-primary-subtle` | 7.80 | primary-300 on primary-900 8.44 | 3 | pass |
| Error edge `border-error` on surface | 4.34 | 4.44 (raised) | 3 | pass |
| Disabled mark `text-neutral-disabled` on `bg-subtle` | 4.78 | 4.41 | 3 (disabled) | pass |
| Label `text-primary` | 18.19 | 15.26 | 4.5 | pass |

Replaced Figma pairs (audit §8.1): unchecked border Neutrals300 1.52:1 (#36); focused unchecked border Primary200 1.76:1 (#37); focus ring `#D7D3F4` 67%; disabled mark and border Neutrals200 on Neutrals100 1.13:1 (state not perceivable). The checked look (indigo mark and edge on Primary50) is kept from Figma.

## 7. Behaviour and accessibility

- Pattern: WAI-ARIA APG **Checkbox** (dual-state; mixed for indeterminate). Use a native `<input type="checkbox">` under the drawn box so forms, autofill and assistive tech work; `aria-checked="mixed"` only via the native `indeterminate` property.
- Keyboard: Tab to each checkbox; Space toggles. (Enter does not, per APG.) In a group each checkbox is its own tab stop.
- Label: the whole row is a `<label>`; clicking the label toggles. Supporting text is linked with `aria-describedby`.
- Group: `<fieldset>` + `<legend>`; group helper and error linked to the fieldset with `aria-describedby`; `aria-invalid` on each input when the group is in error; `required` on a group means "at least one", stated in the legend marker and enforced by the form, not by native `required` on every box.
- A single required checkbox (agreement): native `required` + `aria-required`, error "Confirm that the details are correct to continue".
- Indeterminate: only a parent "select all" with mixed children; clicking it checks all.
- Long translated labels wrap under themselves, aligned to the label's start, never under the box.
- Never use a checkbox to trigger an immediate action or a setting that applies at once: that is a Switch.

## 8. Content

- Label: a statement the person agrees with or an option name, sentence case, no full stop for a single phrase.
- Group legend: the question, ending with "?" when it is one.

| Use | Legend / label | Supporting / helper | Error |
|---|---|---|---|
| Declaration | I confirm that the details above are correct | False information can stop your benefit | Confirm that the details are correct to continue |
| Benefits to claim | Which benefits do you want to claim? (helper: Select all that apply) | Options: Old-age pension · Medical scheme refund · Maternity leave benefit | Select at least one benefit |
| Contribution table | "Select all" (indeterminate) + one per row, `aria-label="Select contribution for November 2026"` | – | – |
| Notifications | Send me an SMS when my contribution is received | To +250 788 ••• 245 | – |

## 9. Figma differences

| # | What | Figma | Code | Reason |
|---|---|---|---|---|
| 1 | Source | draft only; CHECK BOX & TOGGLES `20:22` empty; three copies (`306:75843`, Eric's `1346:16947`, nested `306:75002`) | one component | audit §6.4, §8 #32, #37 |
| 2 | Unchecked border | Neutrals300 | `border-strong` | 8.1 #36 |
| 3 | Radius | sm 4, md 6 | `radius-sm` 4 at both sizes | DESIGN.md radius table; audit §8 #13 (6 off the token scale) |
| 4 | Focus | 3px `#D7D3F4` 67% spread ring + Primary200 border on unchecked | outline, border unchanged | 8.1 #37; README §7 |
| 5 | Disabled | Neutrals100 fill, Neutrals200 border and mark | `bg-subtle`, `border-strong-disabled`, mark `text-neutral-disabled` | state must stay perceivable (checked vs not) |
| 6 | Error | none | added | audit §8 #20 |
| 7 | Indeterminate | hidden property | added | table "select all" |
| 8 | Check icon | remote `check`, stroke 1.67 (sm) / 2.0 (md) | drawn tick, `selection-mark-width` 2 | audit §8 #31; no Iconsax tick |
| 9 | Label | 14/20 500 and 16/24 500, `Base/Base Black` | `caption-medium` / `content-accent`, `text-primary` | same values, tokens by role |
| 10 | `State=Disbaled` typo in `_Checkbox base` (`306:74843`) | – | – | naming, audit §8 #34 |
| 11 | `Checked=Default` (toggle only) and `Focused/Active` (radio only) values in one set | separate components | audit §8 #20 |
| 12 | Gap 8 / 12, 2px gaps hard-coded | `space-8` / `space-12` / `space-2` | audit §6.4 |
| 13 | Eric's sizes 16/20/24 by scaling | two sizes | strokes 1.25 / 1.5 and 17.5px text came from scaling |
| 14 | Dark | none | §6 | D2 |

## 10. Open questions

1. **Checked look.** Figma's checked box is a light indigo fill with an indigo tick (kept here). The more common pattern, also used by Figma's own "Check circle", is a solid indigo box with a white tick (white on primary-600 9.33:1). Keep Figma's light style, or switch to solid?

## 11. Renders

- Set (rows: unchecked/checked sm, then md; Default, Hover, Focused, Disabled; then radios, check circles, toggles): [shots/306-75843@2x.png](shots/306-75843@2x.png)
- Eric's state row: [shots/1453-14069@2x.png](shots/1453-14069@2x.png)
