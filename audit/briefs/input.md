# Brief: Input (single-line text field)

A labelled single-line text field: member ID, national ID, phone number, amount, email, password. Shared rules (heights, field box, colours, label/helper/error layout, focus, required marker) are in [README-forms.md](README-forms.md); this brief adds what is specific to Input and repeats the per-state colours so it stands alone.

## 1. Sources

| Node | What | Role |
|---|---|---|
| `374:4251` Input "Component 4" (INPUT ✅ `20:18`), `Type=Input fields` | Canonical, published (recheck C1). 5 variants: Default `374:4356`, Hover `374:4277`, Focused `374:4303`, Destructive `374:4330`, Disabled `374:4252` | **Wins.** It is the canonical, published set and what the Login/Sign Up screens use (`2149:1212`, `2149:1237`, remote copies) |
| `374:4362`, `374:4284`, `374:4310`, `374:4337`, `374:4259` | The field frame in each state (radius, border, fill) | measurements |
| `374:4358` label, `374:4360` "(Required)", `374:4361` red `.`, `374:4388` / `374:4355` hint text, `374:4376` value text, `374:4369` "RWF" leading text, `374:4366` / `374:4372` inline "RW" dropdowns | Parts | anatomy |
| `815:17250` INPUT documentation frame; `826:1614` "Text Input States" (Default, Focused, Filled `826:1755`, Disabled, Destructive) | Docs | Lists a "Filled" state the set does not have |
| `305:69979` (DRAFT - SANDRA) Input, 10 variants; `611:14396` Default 442x56; helper `612:15969` | Draft duplicate (audit §8 #32; recheck: all 10 variants differ) | Loses: 56 tall, radius 10, not published as the ✅ set. Its helper copy is used as an example |
| `2220:945` Input (DRAFT - ERIC): `State=Default` `2220:944`, `State=Active` `2220:943` | Phone number field with "+250" prefix and a clear button | Loses on values (all hard-coded, `#F5F5F5` fill 1.09:1 with no border, Solar icons); **its prefix pattern wins** (the `leadingText` slot) |

## 2. Anatomy

```
<div field>                              Field wrapper (flex column)
  <label>Label <span marker>(required)</span></label>
  <div box>                              the field box (border, fill, radius)
    [leadingIcon]  [leadingText]  <input/>  [trailingText]  [trailingIcon | trailingAction]
  </div>
  <p error>[status-error icon] Error message</p>    only when `error`
  <p description>Helper text</p>              only when `description`
</div>
```

| Part | Code name | Notes |
|---|---|---|
| Label | `label` (prop) | Required; renders `<label htmlFor>`. `hideLabel` keeps it for screen readers only (rare: a field whose purpose is shown by a visible heading next to it) |
| Required marker | from `required` | "(required)" text, see README §5 |
| Field box | `box` (internal) | Shared field box |
| Leading icon | `leadingIcon: IconName` | Decorative, `aria-hidden` |
| Leading text | `leadingText: string` | Fixed text before the value: "+250", "RWF". Figma "Leading text" `374:4369`, Eric's "+250 \|" `2220:911` |
| Native input | `<input>` | All native attributes pass through (`type`, `inputMode`, `autoComplete`, `name`, `value`, `maxLength`, `pattern`) |
| Trailing text | `trailingText: string` | Unit after the value: "RWF", "%" |
| Trailing icon | `trailingIcon: IconName` | Decorative |
| Trailing action | `trailingAction: ReactNode` | One icon-only control inside the box: show/hide password, clear. Must be an RSSB `Button iconOnly variant="ghost" size="sm"` with `aria-label`; the Input sizes it |
| Error | `error: string` | Message above the field (DECISIONS-forms D-F2), `status-error` icon |
| Helper | `description: string` | Under the field (and under the error) |

Dropped from Figma's 15 booleans (recheck §6.2 list): `Show Avatar`, `Show Payment Card`, `With Badge`, `Validated`, `Show Dropdown`, `Show Country`, `With Phone number`, `Label` (duplicate of `Show Label`), `Optional`. Avatar, card logo and badge are composition in the product, not field parts; `Validated` (a green tick on valid input) is not shown, a correct value needs no decoration; Dropdown is [select.md](select.md); a country-code picker is an open question below.

## 3. Props / variants

| Prop | Type / values | Default | Notes |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Same names and heights as Button |
| `label` | `string` | required | |
| `hideLabel` | `boolean` | `false` | |
| `description` | `string` | – | helper text |
| `error` | `string` | – | Sets `aria-invalid`, `border-error`, shows the message |
| `required` | `boolean` | `false` | native `required`, `aria-required`, visible marker |
| `disabled` | `boolean` | `false` | |
| `readOnly` | `boolean` | `false` | |
| `leadingIcon`, `trailingIcon` | `IconName` | – | RSSB icon names |
| `leadingText`, `trailingText` | `string` | – | Not `prefix`/`suffix`: `prefix` is an HTML attribute |
| `trailingAction` | `ReactNode` | – | one ghost icon-only Button |
| `type` | native | `"text"` | `email`, `tel`, `password`, `number` are allowed; for amounts and IDs use `type="text"` + `inputMode="numeric"` (no spinner, keeps leading zeros) |
| `className` | layout only | – | margin, grid placement, width of the wrapper. Never colour, height, padding, radius or font |

No `variant` prop: there is one field look.

## 4. Sizes

| | `sm` | `md` (default) | `lg` |
|---|---|---|---|
| Height | `control-sm-height` 36 **(proposed)** | `control-md-height` 40 **(proposed)** | `control-lg-height` 48 **(proposed)** |
| Padding x | `space-12` (minus `border-width`) | `space-12` | `space-12` |
| Padding y | `space-0` | `space-0` | `space-0` |
| Gap icon/text/value | `space-8` | `space-8` | `space-8` |
| Value and leading/trailing text | `caption-regular` 14/20 | `content-regular` 16/24 | `content-regular` 16/24 |
| Icon box | `icon-16` | `icon-20` | `icon-20` |
| Trailing action | 24x24 (`space-24`), icon `icon-16`, right padding `space-8` | 24x24, icon `icon-20`, right padding `space-8` | 24x24, icon `icon-20`, right padding `space-8` |
| Radius | `radius-md` | `radius-md` | `radius-md` |
| Label, marker, helper, error | `caption-medium` 14/20 | same | same |
| Label → field, field → message | `space-8` | `space-8` | `space-8` |

Trailing action: an icon-only Button cannot sit inside the box at its own height (36 at `sm` in a 36 box). The Input renders the action as a square of `space-24` (24x24, the minimum target) with the icon at `icon-16` (`sm`) or `icon-20` (`md`, `lg`), right padding `space-8` instead of `space-12`. This needs a Button size that does not exist: flagged, see Open questions. Until then the action is the Input's own internal button with Ghost colours (`icon-strong`, hover `bg-muted`, radius `radius-full`), and an `aria-label`.

Font size at `sm` is 14: iOS Safari zooms on focus below 16px. `sm` is for dense desktop tables and toolbars only (DESIGN.md size rule), never on a mobile form.

## 5. States

| State | In Figma | In code |
|---|---|---|
| Default (empty, placeholder) | yes `374:4356` | yes |
| Filled | docs label only (`826:1755`), no variant; value text is grey `#637083` everywhere | yes: value in `text-primary` |
| Hover | yes `374:4277` | yes |
| Focus | "Focused" `374:4303` (3px ring) | yes, focus outline (README §7) |
| Error | "Destructive" `374:4330` | yes, renamed `error` |
| Disabled | yes `374:4252` | yes |
| Read-only | no | added |
| Pressed | no | not applicable to a text field |
| Loading | no | not added. An async check (member ID lookup) shows its result as helper or error text; a spinner inside the field is not part of v1 |

## 6. Colour per state

| State | Fill | Border | Value | Placeholder | Leading/trailing text | Icon |
|---|---|---|---|---|---|---|
| Default | `bg-surface` | `border-strong` | `text-primary` | `text-muted` | `text-muted` | `icon-default` |
| Hover | `bg-surface` | `border-primary` (proposed) | `text-primary` | `text-muted` | `text-muted` | `icon-default` |
| Focus | `bg-surface` | `border-primary` + `border-focus` outline | `text-primary` | `text-muted` | `text-muted` | `icon-default` |
| Error | `bg-surface` | `border-error` (+ outline on focus) | `text-primary` | `text-muted` | `text-muted` | `icon-default` |
| Disabled | `bg-subtle` | `border-strong-disabled` | `text-neutral-disabled` | `text-neutral-disabled` | `text-neutral-disabled` | `text-neutral-disabled` |
| Read-only | `bg-subtle` | `border-default` | `text-primary` | – | `text-muted` | `icon-default` |
| Label | – | – | `text-secondary` in every state (also disabled: people must still read what the field was) | | | |
| Marker "(required)" | – | – | `text-muted` | | | |
| Helper | – | – | `text-muted` | | | |
| Error message + icon | – | – | `text-error` | | | |
| Trailing action icon | – | – | `icon-strong`; hover fill `bg-muted` | | | |

Light / dark hex and contrast are in README §3. Every enabled pair passes. Failures replaced from Figma:

| Figma | Ratio | Replaced by | Ratio (light / dark) |
|---|---|---|---|
| Border Neutrals200 `#E4E7EC` (`374:4362`) | 1.24 | `border-strong` | 5.03 / 4.81 |
| Error border Error200 `#FA9E9E` (`374:4337`) | 2.01 | `border-error` | 4.34 / 5.66 |
| Error text Error `#F20D0D` (`374:4355`) | 4.34 | `text-error` | 6.28 / 6.71 |
| Focus ring `#D7D3F4` 67% (`374:4310`) | < 1.45 | `border-focus` 2px outline | 9.33 / 7.33 |
| Leading text "RWF" `#8A8FB8` (`374:4369`) | 3.13 on white (computed) | `text-muted` | 5.03 / 4.81 |
| Inline dropdown chevron `#667085` 1.67px (`374:4368`), remote | – | not part of Input | – |

## 7. Behaviour and accessibility

- Pattern: a native `<input>` with a `<label>`. There is no APG pattern for a plain text field; follow the HTML semantics (WCAG 1.3.1, 3.3.2, 4.1.2). If suggestions appear while typing it becomes the APG **Combobox** pattern (out of scope here).
- Keyboard: Tab / Shift+Tab in and out; all editing keys native. The trailing action is a separate tab stop after the input. Escape does nothing in a plain Input (see SearchField).
- Labelling: `<label htmlFor={id}>`; `id` generated if not given. `aria-describedby` = error id, then helper id (error read first).
- Error: `aria-invalid="true"`; the message is in the DOM next to the field (not a tooltip). On submit, focus the first invalid field. No `role="alert"` on each field message (that interrupts on every blur); the form summary carries the alert.
- Required: README §5.
- `autoComplete` values for RSSB data: `tel-national` for phone, `email`, `given-name` / `family-name`, `one-time-code` (see OtpInput). Member ID and national ID: `autoComplete="off"` is not needed; leave default.
- `leadingText` / `trailingText` are visible; also add them to the accessible name or description so "+250" or "RWF" is read: the Input puts them in a visually hidden span referenced by `aria-describedby`.
- Long translated labels wrap; the field never shrinks below its container; `leadingText` never wraps.
- Password: `trailingAction` toggles `type` between `password` and `text`; its `aria-label` is "Show password" / "Hide password" and `aria-pressed` reflects the state.

## 8. Content

- Label: a noun phrase, sentence case, no colon, no full stop. "Member ID", not "Enter Member ID:".
- Helper: the format or where to find it, one sentence.
- Error: what is wrong and how to fix it.
- Placeholder: an example only, or nothing.

| Field | Label | Helper | Example error |
|---|---|---|---|
| Member ID | Member ID | 8 digits, printed on your RSSB membership card | Enter your member ID as it appears on your card: 8 digits |
| National ID | National ID number | The 16 digits on your national ID. Use the same ID you used to open your account (from Sandra's draft, `612:15969`) | Enter all 16 digits of your national ID |
| Phone number | Phone number, `leadingText="+250"`, `type="tel"`, `inputMode="tel"` | We send a code to this number | Enter a 9-digit Rwandan mobile number, such as 788 123 456 |
| Contribution amount | Contribution amount, `trailingText="RWF"`, `inputMode="numeric"` | Minimum 1,000 RWF | Enter an amount of at least 1,000 RWF |

## 9. Figma differences (what we change, and why)

| # | What | Figma | Code | Reason |
|---|---|---|---|---|
| 1 | Height | 44 (Medium only), Sandra 56 | sm 36 / md 40 / lg 48 | Size parity with Button (decision D4); 10+24+10 only works for one size (recheck I8) |
| 2 | Radius | 6 Default (`374:4362`), 8 other states | `radius-md` 8 in every state | recheck I1, Part 3 #6; audit §8 #13 |
| 3 | Structure | Default built without `Input with label` (`374:4356`), others nest it | one structure | recheck I2 |
| 4 | Label gap | 6, 8 on Focused | `space-8` always | recheck I3 |
| 5 | Required mark | "(Required)" + 34px red `.` with 0 line height (`374:4361`) | "(required)" text after the label, `space-4` | recheck I4, audit §8 #24 |
| 6 | Padding | 10/14 | 0 / 12 | 4px grid, fixed height (recheck I8, audit §8 #11) |
| 7 | Border colour | Neutrals200 | `border-strong` | audit §8 #36, 8.1 #38 |
| 8 | Hover | Primary border | `border-primary` (same value, new role token) | keeps Figma |
| 9 | Focus | Primary border + 3px `#D7D3F4` ring | `border-primary` + 2px `border-focus` outline, 2px offset | audit §8 #21 pattern; DESIGN.md focus rule |
| 10 | Error | Error200 border, Error text, named "Destructive" | `border-error`, `text-error` + `status-error` icon, prop `error` | audit 8.1 #19, #40; colour never alone |
| 11 | Value text | Neutrals500 (`374:4376`) | `text-primary`; placeholder `text-muted` | "Filled" state in docs (`826:1755`) had no colour of its own |
| 12 | Label colour | Neutrals500 | `text-secondary` | DESIGN.md role table |
| 13 | Helper | 12/20 400 | `caption-medium` 14/20 | no 12px style; DESIGN.md type table |
| 14 | Disabled | fill Neutrals100, border Neutrals200, text Neutrals500 | `bg-subtle`, `border-strong-disabled`, `text-neutral-disabled` | tokens by role; light text value is the same as Figma (neutral-500) |
| 15 | Leading text | "RWF" 12/14 in a fixed 25x24 box, 5px above the value's centre (recheck I7), `#8A8FB8` | `leadingText` at the value's type, `text-muted`, centred | recheck I7 |
| 16 | Inline dropdown | two different "Dropdown" frames, 16px padding in a 24 box (recheck I6) | not part of Input | use Select beside the Input, or a future phone-number field |
| 17 | Hidden icons | 14/16/19/20/24 icons stacked at x 14 (recheck I10) | `icon-16` / `icon-20` by size | recheck I10 |
| 18 | Nested drafts | Badge, Checkbox, menu, scroll bar inside every variant (recheck C8) | none | recheck X1 |
| 19 | Shadow | `Shadow/xs` | none | not tokenised (Button DIFF #12) |
| 20 | Dark | none | every state has a dark value (README §3) | D2 |
| 21 | Read-only | none | `bg-subtle` + `border-default`, value `text-primary` | needed for review screens |

## 10. Open questions

1. **Small icon-only Button for field actions.** The show/hide password and clear actions need a 24x24 ghost icon button that fits inside a field. Add `size="xs"` (24) to Button, or keep it as a part of Input/SearchField only (this brief's default)?
2. **Read-only in dark.** `bg-subtle` and `bg-surface` are the same in dark (neutral-800), so a read-only field on a dark card is marked only by a faint `border-default` (1.27:1). Accept, or give read-only fields a dark `bg-subtle` of their own?
3. **Phone number with a country code picker.** Figma has `Show Country` / `With Phone number` (hidden). Is a country picker needed (diaspora members), or is "+250" fixed text enough for v1?

## 11. Renders

- Canonical set: [../shots-2/374-4251@2x.png](../shots-2/374-4251@2x.png) (rows: Default, Focused / Disabled, Hover / Destructive, then the text areas)
- Eric's phone input with prefix: [shots/2220-945@2x.png](shots/2220-945@2x.png)
