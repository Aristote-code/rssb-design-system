# Brief: SearchField

A text field for searching a list or a page: find a member by ID or name, filter contributions, search claims. It is an [Input](input.md) with a search icon, a clear button and search semantics. Shared rules: [README-forms.md](README-forms.md).

## 1. Sources

| Node | What | Role |
|---|---|---|
| `2230:697` "Search" (DRAFT - ERIC): `State=Default` `2230:696` (placeholder "Search anything", `solar:magnifier-outline` `2228:1689`), `State=Active` `2230:698` (value "10240BW1", 2px `#E5E7EB` border, clear `solar:close-circle-bold-duotone` `2230:713`) | The only search component | **Wins for anatomy** (leading search icon, value, trailing clear). Values lose: all hard-coded (audit §8 #22), fill `#F5F5F5` with no border in Default (1.09:1), radius 10, height 42, Solar icons |
| `374:4251` Input "Component 4" | Canonical field | **Wins for the field box** |
| `2249:8083` "search icon" (two variants `2249:8082` two-tone Primary200 fill + Primary500 stroke 1.8, `2249:8084` stroke only) | A standalone search icon | Loses: Iconsax `search-normal` linear replaces it (audit §8 #39, 8.1 #51) |
| Glyph `⌕` in Empty State `2148:33` | Text glyph used as a search icon | Loses (audit §8 #39) |

## 2. Anatomy

```
<search> or <form role="search">
  <label class=sr-only or visible>Search members</label>
  [search-normal]  <input type="search">  [ (x) clear ]      [Search button]  optional, outside the field
</search>
```

| Part | Code name |
|---|---|
| Landmark wrapper | the `SearchField` renders `<search>` (with `role="search"` fallback) unless `landmark={false}` |
| Label | `label` (required), `hideLabel` default `true` (the icon and placeholder show the purpose; the label stays for screen readers) |
| Leading icon | fixed `search-normal`, decorative |
| Input | `<input type="search" enterKeyHint="search">` |
| Clear button | appears when there is a value; `close-circle`, `aria-label` from translations ("Clear search") |
| Submit | an RSSB `Button` placed next to the field by the product, same `size`, when search runs on submit |
| Description / error | as Input (rare: "Enter at least 3 characters") |

## 3. Props / variants

| Prop | Values | Default |
|---|---|---|
| `size` | `"sm" \| "md" \| "lg"` | `"md"` (`sm` in table toolbars) |
| `label` | `string` | required |
| `hideLabel` | `boolean` | `true` |
| `placeholder` | `string` | – |
| `value`, `defaultValue`, `onValueChange` | `string` | – |
| `onSearch` | `(value) => void` | called on Enter |
| `onClear` | `() => void` | – |
| `clearLabel` | `string` | translated "Clear search" |
| `landmark` | `boolean` | `true` (set `false` when the field filters a table inside another landmark, to avoid many search landmarks) |
| `disabled` | `boolean` | `false` |
| `description`, `error` | `string` | – |

## 4. Sizes

Field box as Input (README §2):

| | `sm` | `md` | `lg` |
|---|---|---|---|
| Height | `control-sm-height` 36 (proposed) | `control-md-height` 40 (proposed) | `control-lg-height` 48 (proposed) |
| Padding x | `space-12`; `space-8` on the right when the clear button shows | same | same |
| Search icon | `icon-16` | `icon-20` | `icon-20` |
| Icon to text | `space-8` | `space-8` | `space-8` |
| Value type | `caption-regular` | `content-regular` | `content-regular` |
| Clear button | 24x24 (`space-24`) hit area, icon `icon-16`, `radius-full` | 24x24, `icon-20` | 24x24, `icon-20` |
| Radius | `radius-md` | `radius-md` | `radius-md` |
| Field to submit Button | `space-8` (Button same size) | | |

Width: fills its container; in a toolbar the layout gives it a column (no fixed 264 as in Figma).

## 5. States

| State | Figma | Code |
|---|---|---|
| Default (empty) | `2230:696` | yes |
| Hover | none | yes (Input) |
| Focus | none ("Active" mixes focus and filled) | yes |
| Filled | `2230:698` "Active" | yes, clear button shown |
| Disabled | none | yes |
| Error | none | yes (rare) |
| Searching | none | the product shows results status in a `role="status"` region ("12 members found"); no spinner in the field |

## 6. Colour per state

Field: README §3 (Input). Additions:

| Part | Default | Hover | Disabled |
|---|---|---|---|
| Search icon | `icon-default` | `icon-default` | `text-neutral-disabled` |
| Clear icon | `icon-strong` | `icon-strong`, fill `bg-muted` | hidden |
| Clear focus | `border-focus` outline around the 24 circle | | |

| Pair | Light | Dark | Target | Result |
|---|---|---|---|---|
| Field edge `border-strong` | 5.03 | 4.81 | 3 | pass |
| Search icon `icon-default` | 5.03 | 6.14 (neutral-800) | 3 | pass |
| Clear icon `icon-strong` | 12.59 | 12.94 | 3 | pass |
| Placeholder `text-muted` | 5.03 | 6.14 | 4.5 | pass |

Replaced Figma pairs: Default fill `#F5F5F5` on white 1.09:1 with no border (the field edge is not perceivable); Active border `#E5E7EB` 2px on `#F5F5F5` 1.14:1; placeholder and icons `#637083` on `#F5F5F5` 4.61:1 (passes, kept as `text-muted` / `icon-default` on `bg-surface`, 5.03).

## 7. Behaviour and accessibility

- Pattern: a native `type="search"` textbox inside a **search landmark** (`<search>` element or `role="search"`). No APG widget pattern applies; if suggestions appear while typing, it becomes the APG **Combobox** pattern (separate brief).
- Keyboard: Enter runs the search (`onSearch`); Escape clears the value (native behaviour of `type="search"`, kept) and keeps focus in the field; Tab reaches the clear button after the input.
- Clear button: a real `<button type="button">` with `aria-label` "Clear search"; after clearing, focus returns to the input and the result status updates.
- Hide the browser's own clear button (`::-webkit-search-cancel-button`) so there is only one.
- Results: when search runs as you type, debounce (300ms) and announce the count politely; never move focus to the results.
- Label: visually hidden by default, but always present and specific ("Search members", "Search claims"), translated.

## 8. Content

| Context | Label (hidden) | Placeholder | Notes |
|---|---|---|---|
| Employer portal, members | Search members | Member ID or name | Accepts "10240BW1" style IDs (Eric's example) |
| Contributions table | Search contributions | Month or receipt number | `size="sm"`, `landmark={false}` |
| Help centre | Search help | e.g. pension age | |

No-results message (product, not the field): "No members match "Mukamana". Check the spelling or search by member ID."

## 9. Figma differences

| # | What | Figma | Code | Reason |
|---|---|---|---|---|
| 1 | Field look | grey fill `#F5F5F5`, no border (Default), 2px `#E5E7EB` (Active) | Input field box: `bg-surface`, `border-strong` 1px | 1.4.11; one field look |
| 2 | Height / radius / padding | 42, 10, 12 | 36/40/48, `radius-md`, `space-12` | size parity; audit §8 #13 |
| 3 | Icons | Solar magnifier and close-circle (duotone) | `search-normal`, `close-circle` (Iconsax linear) | audit §8 #39 |
| 4 | Type | 14/18.23 400, value 500 `#000000` | `content-regular` / `caption-regular`, `text-primary` | audit §8 #24 (off-grid line heights) |
| 5 | States | Default, Active | default, hover, focus, filled, disabled, error | audit §8 #20 |
| 6 | Standalone search icon `2249:8083` | two-tone, 1.8px stroke | not used | audit §8 #31, #39 |
| 7 | Dark | none | README §3 | D2 |

## 10. Open questions

1. **Suggestions.** Does any product need search-as-you-type suggestions (member lookup by name)? That is a combobox and would get its own brief.

## 11. Renders

- Eric's Search: [shots/2230-697@2x.png](shots/2230-697@2x.png)
- search icon set: [shots/2249-8083@2x.png](shots/2249-8083@2x.png)
