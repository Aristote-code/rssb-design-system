# Brief: Textarea (multi-line text field)

A labelled multi-line field for free text: the reason for a claim, a note to an RSSB officer, an address. Shared rules are in [README-forms.md](README-forms.md).

## 1. Sources

| Node | What | Role |
|---|---|---|
| `374:4251` Input "Component 4", `Type=Text area`: Default `374:4389`, Disabled `374:4400`, Hover `374:4411`, Focused `374:4422`, Destructive `374:4433` | Canonical, published | **Wins** |
| Field frames `374:4397`, `374:4408`, `374:4419`, `374:4430`, `374:4441`; text `374:4442` "Enter a description..."; hint `374:4443` (14/20 400 `Gray/600`, remote style); label row `374:4436` with marker `374:4440` (`*` in Error) | Parts | measurements |
| `305:69979` (DRAFT - SANDRA) text areas `305:71628`, `305:71639`, `305:71650`, `305:71672`, `305:71661` | Draft duplicate | Loses (duplicate of the canonical, audit §8 #32) |

## 2. Anatomy

```
<label>Label (required)</label>
<div box><textarea/></div>
<div footer>  [danger] Error message        120 / 500   </div>   counter only with maxLength + showCount
<p>Helper text</p>
```

| Part | Code name |
|---|---|
| Label, marker | `label`, `required` |
| Field box with native `<textarea>` | `box` |
| Error | `error` |
| Helper | `description` |
| Character count | `showCount` (needs `maxLength`) |

No icons, prefixes or actions inside a text area.

## 3. Props / variants

| Prop | Type / values | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | |
| `hideLabel` | `boolean` | `false` | |
| `description` | `string` | – | |
| `error` | `string` | – | |
| `required`, `disabled`, `readOnly` | `boolean` | `false` | |
| `rows` | `number` | `4` | minimum visible lines |
| `maxRows` | `number` | – | grows with content up to this many lines, then scrolls; without it the person resizes vertically |
| `maxLength` | `number` | – | native |
| `showCount` | `boolean` | `false` | shows "120 of 500 characters" |
| native `<textarea>` attributes | | | `name`, `value`, `onChange`, `autoComplete`, `spellCheck`, `lang` |

No `size` prop: height parity applies to single-line controls; a text area's height comes from `rows`. Its type is the `md` field type.

## 4. Sizes

| Property | Token | Figma |
|---|---|---|
| Line | `content-regular` 16/24 | 16/24 400 |
| Padding x | `space-12` (minus `border-width`) | 14 |
| Padding y | `space-8` (minus `border-width`): the first line sits where a md Input's text sits | 10 |
| Minimum height | `rows` × 24 + 2 × `space-8` (rows 4 → 112) | 154 fixed, off the 4px grid (recheck I8) |
| Radius | `radius-md` | 8 |
| Border | `border-width` | 1 |
| Resize | vertical only (`resize: vertical`); none when `maxRows` is set | – |
| Width | fills its container | 320 fixed, HUG on Default (recheck I9) |
| Label, helper, error, counter | `caption-medium`; gaps as Input (`space-8`, `space-4`) | |
| Counter to error | the counter sits at the end of the error/helper row, `space-8` from the message | |

## 5. States

| State | Figma | Code |
|---|---|---|
| Default / filled | `374:4389` (placeholder only) | yes, value `text-primary` |
| Hover | `374:4411` | yes |
| Focus | `374:4422` (ring) | yes |
| Error | `374:4433` "Destructive" | yes |
| Disabled | `374:4400` | yes |
| Read-only | – | added |
| Over the limit | – | not possible with native `maxLength`; when the limit is soft (server rule), the counter turns `text-error` and the field gets `error` |

## 6. Colour per state

Same as Input (README §3):

| State | Fill | Border | Text | Placeholder |
|---|---|---|---|---|
| Default | `bg-surface` | `border-strong` | `text-primary` | `text-muted` |
| Hover | `bg-surface` | `border-primary` (proposed) | `text-primary` | `text-muted` |
| Focus | `bg-surface` | `border-primary` + `border-focus` outline | `text-primary` | `text-muted` |
| Error | `bg-surface` | `border-error` | `text-primary` | `text-muted` |
| Disabled | `bg-subtle` | `border-strong-disabled` | `text-neutral-disabled` | `text-neutral-disabled` |
| Read-only | `bg-subtle` | `border-default` | `text-primary` | – |
| Label / marker / helper / counter / error | `text-secondary` / `text-muted` / `text-muted` / `text-muted` / `text-error` |

Figma pairs replaced: border Gray/300 `#D0D5DD` 1.47:1 (8.1 #39, a remote style, recheck C4) → `border-strong` 5.03; disabled fill Neutrals50 + Gray/300 border → `bg-subtle` (same neutral-50 value) + `border-strong-disabled`; error border Error200 2.01 → `border-error` 4.34; placeholder Neutrals500 (5.03, 8.1 #22 lists Gray/500 4.97 in the panel reading) → `text-muted`. Dark values: README §3, all pass.

## 7. Behaviour and accessibility

- Native `<textarea>` with `<label>`. No APG pattern (plain form control).
- Keyboard: Enter adds a line; it never submits the form. Tab leaves the field (no tab characters).
- `aria-describedby` = error id, helper id, counter id.
- Counter: a visually shown "120 of 500 characters"; a separate visually hidden `aria-live="polite"` region announces only at thresholds (50 left, 20 left, 0 left), not every keystroke.
- Auto-grow (`maxRows`) must not move the page under the caret; resize handle must stay reachable.
- Long text in Kinyarwanda and French: width fills the container, so lines are not artificially short.

## 8. Content

| Use | Label | Helper | Error |
|---|---|---|---|
| Medical claim | Reason for your claim | Say what treatment you had and where. You can add receipts in the next step | Tell us the reason for your claim |
| Note to officer | Message to RSSB | Do not include your PIN or password | Write a message of up to 500 characters |
| Pension address change | New postal address | District, sector, cell and village | Enter your district and sector at least |

## 9. Figma differences

| # | What | Figma | Code | Reason |
|---|---|---|---|---|
| 1 | Height | fixed 154 | `rows` (default 4 → 112), grows or resizes | 154 off-grid (recheck I8); content decides height |
| 2 | Width / sizing | HUG on variants, FIXED label on one copy (recheck I9) | fills container | recheck I9 |
| 3 | Border | Gray/300 remote style 1.47:1 | `border-strong` | 8.1 #39, recheck C4 |
| 4 | Padding | 10/14 | `space-8` / `space-12` | 4px grid |
| 5 | Required mark | `*` in Error, hidden (`374:4440`), plus "(Required)" | "(required)" text | README §5 |
| 6 | Helper | `Gray/600` 14/20 400 (remote style) on text areas, 12/20 on inputs | `caption-medium` `text-muted` on both | one rule |
| 7 | Focus | stacked shadows + 3px `#D7D3F4` ring (`374:4430`) | outline | README §7 |
| 8 | Error | Error200 border, "Destructive" | `border-error`, `error` prop | 8.1 #40 |
| 9 | Counter | none | optional | long free text needs it |
| 10 | Dark | none | README §3 | D2 |

## 10. Open questions

None specific to Textarea (shared questions in README).

## 11. Renders

[../shots-2/374-4251@2x.png](../shots-2/374-4251@2x.png), lower half (Default, Disabled, Hover, Destructive, Focused text areas).
