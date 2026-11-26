# Brief: Select

A labelled field that picks one value from a short list: district, relationship of a dependant, payment method, language. The trigger looks like an Input; the list reuses the menu item look from [dropdown-menu.md](dropdown-menu.md). Shared rules: [README-forms.md](README-forms.md).

## 1. Sources

| Node | What | Role |
|---|---|---|
| `374:4251` Input "Component 4" with `Show Dropdown` (boolean, false by default) and `Arrow_Square_Down` `374:4378` (vuesax linear 20x20, hidden) | The canonical field; a select is this field with a trailing arrow and the menu open below | **Wins for the trigger** |
| `826:1948` "Component 6" (INPUT docs, "Dropdown" example `826:1941`): field `374:4362` + open `Input dropdown menu` | Documentation example of an open select | layout reference |
| `301:54877` "Input dropdown menu" (DRAFT - SANDRA), nested in every Input variant as `374:4387`; hidden search row `301:54741` | Menu container; hidden search means a filterable variant was intended | **Container values**; search is out of scope (open question) |
| `375:2961` Input dropdown/menu item (DROPDOWNS) | Option rows | **Wins for options** |
| `374:4366`, `374:4372` inline "Dropdown" frames ("RW" + `chevron-down` remote `114:520`) inside the field | A country-code mini-select inside the Input | Loses (recheck I6); not part of Select |
| `295:14015` (DRAFT - SANDRA) items with `With CheckBox` | Multi-select rows | Out of scope (open question) |

## 2. Anatomy

```
<label>Relationship (required)</label>
<button combobox box>  [leadingIcon]  Selected value or placeholder ……  chevron-down  </button>
<ul listbox>                              popup: bg-raised, shadow-float
  <li option>Spouse</li>
  <li option aria-selected>Child   ✓</li>
  …
</ul>
[danger] Error · Helper
```

| Part | Code name |
|---|---|
| Root | `Select` (`label`, `description`, `error`, `required`, `size`, `placeholder`, `value`, `onValueChange`, `name`, `disabled`) |
| Trigger | rendered by `Select` (the field box, `role="combobox"`) |
| Value | the selected item's label, or `placeholder` |
| Chevron | `chevron-down` (rotates 180° while open, no rotation under reduced motion) |
| List | `role="listbox"` popup |
| Option | `SelectItem` (`value`, `disabled`, `description`, `leadingIcon`) |
| Group | `SelectGroup` + `SelectLabel` |
| Separator | `SelectSeparator` |
| Selected mark | `tick-circle`, trailing, `icon-20` |
| Hidden native value | a hidden `<input name>` so the value posts with the form |

## 3. Props / variants

| Prop | Type / values | Default |
|---|---|---|
| `size` | `"sm" \| "md" \| "lg"` | `"md"` |
| `label` | `string` | required |
| `hideLabel` | `boolean` | `false` |
| `placeholder` | `string` | translated "Select" (see Content) |
| `description`, `error` | `string` | – |
| `required`, `disabled` | `boolean` | `false` |
| `value`, `defaultValue`, `onValueChange` | `string` | – |
| `name` | `string` | – |
| `leadingIcon` | `IconName` | – |
| `SelectItem.description` | `string` | – (second line, like a menu item) |
| `SelectItem.disabled` | `boolean` | `false` |

No `multiple` and no `searchable` in v1 (open questions).

## 4. Sizes

Trigger = field box (README §2) at the three sizes:

| | `sm` | `md` | `lg` |
|---|---|---|---|
| Height | `control-sm-height` 36 (proposed) | `control-md-height` 40 (proposed) | `control-lg-height` 48 (proposed) |
| Padding x | `space-12` | `space-12` | `space-12` |
| Value type | `caption-regular` | `content-regular` | `content-regular` |
| Chevron and leading icon | `icon-16` | `icon-20` | `icon-20` |
| Value to chevron gap | `space-8` | `space-8` | `space-8` |
| Radius | `radius-md` | `radius-md` | `radius-md` |

List: as `DropdownMenuContent` ([dropdown-menu.md](dropdown-menu.md) §4): `bg-raised`, `shadow-float`, `border-default`, `radius-md`, padding `space-4`, max height `menu-max-height` (proposed), min width = trigger width, offset `space-4`. Options at every trigger size use the one item size (min 40, `content-accent`, padding `space-8` / `space-12`); in a `sm` trigger the list stays at 40 rows so options remain easy to hit.

## 5. States

| Part | State | Figma | Code |
|---|---|---|---|
| Trigger | default / placeholder / filled | Input `374:4356` (no select variant) | yes |
| Trigger | hover | Input hover | yes |
| Trigger | focus | Input focused | yes |
| Trigger | open | none | `border-primary`, chevron rotated, `aria-expanded="true"` |
| Trigger | error | Input destructive | yes |
| Trigger | disabled | Input disabled | yes |
| Trigger | read-only | none | not offered: show the value as text, or a read-only Input |
| Option | default, highlighted, disabled | `375:2962`, `375:2970` / `375:2978`, `375:2987` | yes |
| Option | selected | none (hidden `Tick` `375:2986`) | `text-link` label + `tick-circle`, `aria-selected="true"` |
| List | empty | none | "No options" row in `text-muted` (only when options load from the server) |
| List | loading | none | not in v1; load options before opening |

## 6. Colour per state

Trigger: identical to the field colours (README §3).

| Trigger state | Fill | Border | Value | Placeholder | Chevron |
|---|---|---|---|---|---|
| Default | `bg-surface` | `border-strong` | `text-primary` | `text-muted` | `icon-default` |
| Hover | `bg-surface` | `border-primary` (proposed) | `text-primary` | `text-muted` | `icon-default` |
| Focus | `bg-surface` | `border-primary` + `border-focus` outline | | | |
| Open | `bg-surface` | `border-primary` | `text-primary` | `text-muted` | `icon-strong` |
| Error | `bg-surface` | `border-error` | | | |
| Disabled | `bg-subtle` | `border-strong-disabled` | `text-neutral-disabled` | `text-neutral-disabled` | `text-neutral-disabled` |

| Option state | Fill | Label | Description | Mark |
|---|---|---|---|---|
| Default | none (`bg-raised`) | `text-primary` | `text-muted` | – |
| Highlighted | `bg-primary-subtle` | `text-link` | `text-link` | – |
| Selected | none | `text-link` | `text-muted` | `tick-circle` in `text-link` |
| Selected + highlighted | `bg-primary-subtle` | `text-link` | `text-link` | `tick-circle` in `text-link` |
| Disabled | none | `text-neutral-disabled` | `text-neutral-disabled` | – |

Contrast: trigger pairs in README §3; option pairs in [dropdown-menu.md](dropdown-menu.md) §6 (`text-link` on `bg-raised` 9.33 light, primary-300 on neutral-700 5.75 dark). Selected is shown by the mark and `aria-selected`, never by colour alone.

## 7. Behaviour and accessibility

- Pattern: WAI-ARIA APG **Select-Only Combobox** (trigger `role="combobox"` with `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant` while open; popup `role="listbox"`, `role="option"`). Build on Radix Select.
- Keyboard (APG): on the closed trigger, Enter / Space / ArrowDown / ArrowUp open; Alt+ArrowDown opens without moving; typing letters selects matching options without opening. Open: ArrowUp/Down move, Home/End, PageUp/PageDown by 10, type-ahead, Enter / Space select and close, Escape closes without change, Tab selects the highlighted option and moves on (APG behaviour), focus stays on the trigger.
- Label: `<label>` points at the trigger (`aria-labelledby` = label id + value id, so "Relationship, Child" is read).
- Error / helper: `aria-describedby` on the trigger, error first. `aria-invalid` and `aria-required` on the trigger.
- Native fallback: for a list over about 15 options on a mobile form, or where a native picker is clearly better (date parts), a native `<select>` styled with the same field box is acceptable; the component exposes `native` only if the user asks (open question 3).
- Long translated values: the trigger shows one line with an ellipsis; the full value is in the accessible name and in the list, where options wrap.
- Positioning: list opens below, flips above near the bottom of the viewport, never covers the trigger.

## 8. Content

- Label names the thing: "District", not "Select district".
- Placeholder: "Select" + the noun, from translations ("Select a district"). A placeholder is never a valid value.
- Order options in the order people expect (relationship: Spouse, Child, Parent), alphabetically only for long neutral lists (districts).
- Error: "Select the relationship of this dependant to you".

| Field | Label | Options (examples) | Helper |
|---|---|---|---|
| Dependant | Relationship | Spouse · Child · Parent | We may ask for a birth or marriage certificate |
| Payment | Payment method | MTN Mobile Money · Airtel Money · Bank transfer | Fees depend on the method |
| Address | District | Bugesera · Gasabo · Kicukiro · … (30) | – |
| Settings | Language | Ikinyarwanda · English · Français (each in its own language, with `lang`) | – |

## 9. Figma differences

| # | What | Figma | Code | Reason |
|---|---|---|---|---|
| 1 | No Select component | Input with `Show Dropdown` + hidden menu inside every variant (recheck C8) | `Select` of its own; Input contains no menu | recheck X1, Part 3 #5 |
| 2 | Arrow icon | `Arrow_Square_Down` vuesax linear/NoSquare 20 (`374:4378`), remote `chevron-down` `114:520` 19x19 at y 12.5 (recheck I6) | `chevron-down` Iconsax, `icon-16`/`icon-20` | audit §8 #39 |
| 3 | Menu row misalignment | first row shows a checkbox, others hide it (recheck I5) | single-select has no checkbox; selected mark trailing | recheck I5 |
| 4 | Container | radius 10, padding 4/2, no shadow, 272 high | `radius-md`, `space-4`, `shadow-float`, `menu-max-height` 288 | DESIGN.md elevation |
| 5 | Option rows | 44 / 72 tall, padding 10/14 | 40 min, `space-8` / `space-12` | dropdown-menu §9 |
| 6 | Selected state | none (Focus look only) | mark + `text-link` | audit §8 #19 ("Dropdown item: Default, Hover, Focus, Selected, Disabled") |
| 7 | Inline country dropdown inside the field | `374:4366`, `374:4372` | not supported | recheck I6 |
| 8 | Scroll bar | custom, 1.24:1 | native | dropdown-menu §9 #13 |
| 9 | Search row | hidden `301:54741`, inner radius 16 | not in v1 | open question |
| 10 | Trigger values | as Input (44, radius 6/8, Neutrals200 border) | field box | input.md §9 |
| 11 | Dark | none | as §6 | D2 |

## 10. Open questions

1. **Searchable select (combobox).** Sandra's menu has a hidden search row (`301:54741`). Needed for long lists (30 districts, 416 sectors, health facilities)? It is a separate APG Combobox (editable, list autocomplete) and would be its own brief.
2. **Multi-select.** Sandra's item has `With CheckBox` (`295:14015`). Is picking several values from a list needed (e.g. several dependants)? A checkbox group is usually better for up to about 7 options.
3. **Native `<select>` option.** Allow a `native` mode for mobile forms, or always the custom list?

## 11. Renders

- Canonical field (the trigger): [../shots-2/374-4251@2x.png](../shots-2/374-4251@2x.png)
- Option rows: [../shots-2/375-2961@2x.png](../shots-2/375-2961@2x.png)
