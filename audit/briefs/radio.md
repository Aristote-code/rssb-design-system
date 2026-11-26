# Brief: Radio group

A set of options where the person picks exactly one, all visible at once: how to receive a pension (bank or mobile money), marital status, "Do you have dependants? Yes / No". Shared rules: [README-forms.md](README-forms.md) §8; it mirrors [checkbox.md](checkbox.md) except where noted.

## 1. Sources

| Node | What | Role |
|---|---|---|
| `306:75843` "Checkbox" set (DRAFT - SANDRA), `Type=Radio`: 16 variants | Only radio set | **Wins** |
| Unchecked sm Default `306:75104`, Focused `306:75032`, Disabled `306:75056`; checked sm `Focused/Active` `306:75008` (no `Checked=True, State=Default` at sm, audit §6.4), Disabled `306:74960`; md checked Default `306:75020`; md Focused `306:74948`, `306:75044` | | measurements |
| `_Checkbox base` radio variants, e.g. `306:74841` (unchecked), `306:74856` (checked); dot 6 (sm, `I307:76761;1100:579`), 8 (md, `I307:76781;1100:584`) | Circle and dot | measurements |
| `1454:26904` "Design/System/Radio buttons" (DRAFT - ERIC): docs on the copied set `1346:16947`, states Default / Hover / Focused/Active / Focused / Disabled (`1454:27188`, `1454:27190`, `1454:27189`, `1454:27230`, `1454:27191`), sizes 16/20/24 by scaling | Documentation | Loses for values; **definition text used** ("Radio buttons should be used when the user needs to see all available options side by side") |

## 2. Anatomy

```
<fieldset role=radiogroup>
  <legend>Question (required)</legend>
  helper · [danger] error
  <label row> (●) Option label
              Supporting text </label>
  …
</fieldset>
```

| Part | Code name |
|---|---|
| Group | `RadioGroup` (`legend`, `description`, `error`, `required`, `value`, `defaultValue`, `onValueChange`, `name`, `size`, `orientation`) |
| Option | `Radio` (`value`, `label`/`children`, `description`, `disabled`) |
| Native input | `<input type="radio">`, visually hidden |
| Circle, dot | drawn |

## 3. Props / variants

| Prop | Values | Default |
|---|---|---|
| `RadioGroup.size` | `"sm" \| "md"` | `"md"` |
| `RadioGroup.orientation` | `"vertical" \| "horizontal"` | `"vertical"` (horizontal only for two or three short options such as Yes / No; wraps when the text grows) |
| `RadioGroup.required`, `disabled` | `boolean` | `false` |
| `RadioGroup.error`, `description` | `string` | – |
| `Radio.disabled` | `boolean` | `false` |
| `Radio.description` | `string` | – |

Size is set on the group, not per radio.

## 4. Sizes

| | `sm` | `md` (default) |
|---|---|---|
| Circle | `selection-sm-size` 16 (proposed) | `selection-md-size` 20 (proposed) |
| Radius | `radius-full` | `radius-full` |
| Border | `border-width` | `border-width` |
| Dot | inset `border-width` + `space-4` → 6 | inset `border-width` + `space-4` → 10 |
| Circle to label | `space-8` | `space-12` |
| Label | `caption-medium` | `content-accent` |
| Supporting | `caption-regular` | `caption-regular` |
| Offset from row top | `space-2` | `space-2` |
| Between options (vertical) | `space-12` | `space-16` |
| Between options (horizontal) | `space-24` | `space-24` |
| Hit area | whole row, ≥ `space-24` | whole row |

The md dot becomes 10 (Figma 8): derived from tokens instead of a raw 8 inside a 20 circle, and it keeps the same ring width as sm. Flagged in §9.

## 5. States

| State | Figma | Code |
|---|---|---|
| Unchecked default / hover | yes | yes |
| Checked default | md only (`306:75020`); sm has `Focused/Active` (`306:75008`) instead | both sizes |
| Checked hover | yes | same as checked |
| Focus | "Focused" ring | outline around the circle |
| Disabled (both) | yes | yes |
| Error | none | added (group level) |
| Read-only | none | not offered |

## 6. Colour per state

Same tokens as Checkbox (the dot takes the mark's token):

| State | Fill | Border | Dot | Label |
|---|---|---|---|---|
| Unchecked | `bg-surface` | `border-strong` | – | `text-primary` |
| Unchecked hover | `bg-primary-subtle` | `border-primary` (proposed) | – | `text-primary` |
| Checked (+ hover) | `bg-primary-subtle` | `border-primary` | `border-primary` | `text-primary` |
| Focus | + `border-focus` outline | | | |
| Error | as state, border `border-error` | | | |
| Disabled unchecked | `bg-subtle` | `border-strong-disabled` | – | `text-neutral-disabled` |
| Disabled checked | `bg-subtle` | `border-strong-disabled` | `text-neutral-disabled` | `text-neutral-disabled` |

Contrast: as [checkbox.md](checkbox.md) §6 (edges 5.03 / 9.33 / 4.34 light, 4.81 / 5.75 / 4.44 dark; dot 7.80 light, 8.44 dark; disabled dot 4.78 / 4.41). Replaced: unchecked Neutrals300 1.52:1 (8.1 #36), focused unchecked Primary200 1.76:1 (8.1 #37), disabled dot Neutrals200 on Neutrals100 1.13:1.

## 7. Behaviour and accessibility

- Pattern: WAI-ARIA APG **Radio Group**. Native radios with one shared `name` inside a `<fieldset>` + `<legend>` give the same semantics.
- Keyboard: Tab enters the group on the checked radio (or the first if none is checked) and Tab leaves the group: one tab stop. ArrowDown / ArrowRight move to and select the next option, ArrowUp / ArrowLeft the previous, wrapping. Space selects the focused option if none is selected. Disabled options are skipped.
- No option is pre-selected unless there is a safe, likely default; a pre-selected answer to a legal question ("Are you married?") is never used.
- Required: the legend shows "(required)"; error "Select how you want to receive your pension".
- Error: under the legend, linked to the fieldset with `aria-describedby`; `aria-invalid` on the inputs.
- More than about 7 options, or options that are long lists of names (districts): use [select.md](select.md).
- A radio never changes the page by itself; an option may reveal one follow-up field directly under it (conditional reveal), announced by its position, with focus left on the radio.
- Long translated labels wrap aligned with the label start; horizontal groups wrap onto new lines.

## 8. Content

| Legend | Options | Helper | Error |
|---|---|---|---|
| How do you want to receive your pension? | Bank account · MTN Mobile Money · Airtel Money | You can change this later in your profile | Select how you want to receive your pension |
| Do you have dependants? | Yes · No (horizontal) | Children under 21 or a spouse who depends on you | Select yes if you have dependants |
| Who is paying this contribution? | Me (self-employed) · My employer | – | Select who is paying this contribution |

## 9. Figma differences

| # | What | Figma | Code | Reason |
|---|---|---|---|---|
| 1 | Missing variant | sm has no `Checked=True, State=Default`; `Focused/Active` stands in | full matrix | audit §6.4, §8 #20 |
| 2 | Border | Neutrals300 1.52:1 | `border-strong` | 8.1 #36 |
| 3 | Dot | 6 (sm), 8 (md) | inset `border-width` + `space-4`: 6 / 10 | token-derived; md dot 2px larger |
| 4 | Radius | 8 / 10 / 100 hard-coded | `radius-full` | audit §8 #13, #14 |
| 5 | Focus | spread ring + Primary200 border | outline | 8.1 #37 |
| 6 | Disabled | Neutrals200 dot on Neutrals100 | `text-neutral-disabled` dot on `bg-subtle` | state must be perceivable |
| 7 | Error | none | added | audit §8 #20 |
| 8 | Lives in the "Checkbox" set as a `Type` | own components (`RadioGroup`, `Radio`) | different semantics and keyboard |
| 9 | Dark | none | §6 | D2 |

## 10. Open questions

None specific (shared ones in README; the checked-look question in checkbox.md applies here too: solid indigo circle with a white dot, or Figma's light fill with an indigo dot).

## 11. Renders

- Set, radio rows in the middle: [shots/306-75843@2x.png](shots/306-75843@2x.png)
- Eric's radio documentation: [shots/1454-26904@2x.png](shots/1454-26904@2x.png)
