# Wave C1 briefs: form controls

Briefs for the RSSB form controls, written before any code. Each brief says what the component is, which Figma node it comes from, which tokens it uses in every state (light and dark), and what we change from Figma and why. The Button brief and its record of changes (`docs/_review/t6/DIFF.md`) are the model.

Date: 2026-11-25. Sources: cached REST JSON in `audit/raw/rest/` and, for the draft nodes that were never fetched, `audit/raw/rest/briefs/nodes-forms-drafts.json` (one GET, see "Figma requests" below). Contrast ratios are computed from the hex values in `tokens/tokens.json` (WCAG 2.x relative luminance).

## Index

| Brief | Code name(s) | Main Figma source | Status in Figma |
|---|---|---|---|
| [input.md](input.md) | `Input` | `374:4251` Input "Component 4" (INPUT ✅), `Type=Input fields` | canonical, published |
| [textarea.md](textarea.md) | `Textarea` | `374:4251`, `Type=Text area` | canonical, published |
| [select.md](select.md) | `Select`, `SelectItem`, `SelectGroup`, `SelectSeparator` | `374:4251` with `Show Dropdown`, `301:54877` Input dropdown menu, `375:2961` menu item | canonical item, draft menu |
| [dropdown-menu.md](dropdown-menu.md) | `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuSeparator`, `DropdownMenuLabel` | `375:2961` Input dropdown/menu item (incl. `Type=Highlighted`), `375:3011` `_Scroll bar` (note only) | canonical, published |
| [checkbox.md](checkbox.md) | `Checkbox`, `CheckboxGroup` | `306:75843` (DRAFT - SANDRA), Eric's `1428:14178` | draft only (CHECK BOX & TOGGLES `20:22` is empty) |
| [radio.md](radio.md) | `RadioGroup`, `Radio` | `306:75843` `Type=Radio`, Eric's `1454:26904` | draft only |
| [toggle.md](toggle.md) | `Switch` (Figma "Toggle"); Figma "Check circle" is not a control | `306:75843` `Type=Toggle` / `Type=Check circle`, Eric's `1454:27272` | draft only |
| [search-field.md](search-field.md) | `SearchField` | `2230:697` Search (DRAFT - ERIC), `2249:8083` search icon | draft only |
| [otp-input.md](otp-input.md) | `OtpInput` | `2220:945` Input `State=OTP` (DRAFT - ERIC), `443:22713` OTP slots (DRAFT - SANDRA) | draft only |

Draft-only components need the user's sign-off on which draft is authoritative (audit §9 Q12). These briefs pick a winner per component and say why.

## Shared decisions (every form control follows these)

### 1. Height parity with Button

A field sits in a row with buttons, so it uses the Button heights: `sm` 36, `md` 40 (default), `lg` 48. Same `size` prop name and values as Button (`size: "sm" | "md" | "lg"`, default `"md"`).

| Size | Field height | Matches |
|---|---|---|
| `sm` | 36 | `button-sm-height` |
| `md` | 40 | `button-md-height` |
| `lg` | 48 | `button-lg-height` |

**Missing tokens.** The height tokens are named for Button only (`usage`: "Button Small height for every type and state"). Proposed: `control-sm-height` 36px, `control-md-height` 40px, `control-lg-height` 48px ("Height of every single-line control at that size: Button, Input, Select trigger, SearchField, OTP cell"). Alternative with no new names: widen the `button-*-height` usage notes to "every single-line control". Either way the value is the same; the briefs write `control-*-height` and mark it **(proposed)**.

Figma today: canonical Input 44 (`374:4356`), Sandra's Input 56 (`611:14396`), Eric's Input 44 (`2220:909`), Eric's Search 42 (`2230:696`), Sandra's OTP cells 62 (`443:22715`). None matches a Button height, so a Medium Input next to a Medium Button is 4px taller today.

### 2. The field box (Input, Textarea, Select trigger, SearchField, OTP cell)

One box, used by every text-entry control so they look and behave the same.

| Property | Token | Figma today |
|---|---|---|
| Radius | `radius-md` (8) | 6 on Default (`374:4362`, `Radius/sm`), 8 on other states (recheck I1); 10 on Eric's and Sandra's drafts; 16 on OTP cells |
| Border | `border-width` (1px, inside) | 1px inside |
| Padding x | `space-12` (content sits 12 from the outer edge: padding = `space-12` − `border-width`, as Button does) | 14 hard-coded (recheck I8) |
| Padding y | `space-0`; fixed height centres the line | 10 hard-coded |
| Icon-to-text gap | `space-8` | 8 |
| Icon box | `icon-16` at `sm`, `icon-20` at `md` and `lg` (same as Button) | 14, 16, 19, 20 and 24 mixed (recheck I10) |
| Value type | `caption-regular` (14/20) at `sm`; `content-regular` (16/24) at `md` and `lg` | 16/24 400 |
| Shadow | none | `Shadow/xs` 0 1 2 `#101828` 5% (remote style, not tokenised; Button DIFF #12) |
| Width | fills its container (`width: 100%`); layout sets the column width. Never a fixed width: labels and values run longer in Kinyarwanda and French | fixed 320 |
| Motion | `border-color`, `background-color` transition `duration-fast` `ease-standard`, none under `prefers-reduced-motion` | none |

### 3. Field colours per state (shared by Input, Textarea, Select trigger, SearchField, OTP cell)

| State | Fill | Border | Value | Placeholder | Icon |
|---|---|---|---|---|---|
| Default (empty or filled) | `bg-surface` | `border-strong` | `text-primary` | `text-muted` | `icon-default` |
| Hover | `bg-surface` | `border-primary` **(proposed)** | `text-primary` | `text-muted` | `icon-default` |
| Focus (any focus; text fields show it on click too) | `bg-surface` | `border-primary` + outline `focus-ring-width` in `border-focus`, `focus-ring-offset` away | `text-primary` | `text-muted` | `icon-default` |
| Error | `bg-surface` | `border-error` (also on hover; on focus `border-error` + the focus outline) | `text-primary` | `text-muted` | `icon-default` |
| Disabled | `bg-subtle` | `border-strong-disabled` (usage to widen) | `text-neutral-disabled` (usage to widen) | `text-neutral-disabled` | `text-neutral-disabled` |
| Read-only | `bg-subtle` | `border-default` | `text-primary` | n/a | `icon-default` |

Light / dark values and contrast (ratios against the surface the field sits on; the lowest of `bg-page`, `bg-surface`, `bg-raised` in dark):

| Pair | Light | Dark | Target | Result |
|---|---|---|---|---|
| `border-strong` (field edge) | neutral-500 on white 5.03 | neutral-400 on neutral-700 4.81 (6.14 on neutral-800, 6.96 on neutral-900) | 3:1 | pass |
| `border-primary` (hover, focus, checked) | primary-600 on white 9.33 | primary-300 on neutral-700 5.75 (7.33 on neutral-800) | 3:1 | pass |
| `border-error` | error-600 on white 4.34 | error-400 on neutral-800 5.66 | 3:1 | pass |
| `border-focus` outline | primary-600 on white 9.33 | primary-300 on neutral-800 7.33 | 3:1 | pass |
| `text-primary` value | 18.19 on white | 15.26 on neutral-800 | 4.5:1 | pass |
| `text-muted` placeholder, helper | 5.03 on white; 4.78 on neutral-50 | 4.81 on neutral-700, 6.14 on neutral-800 | 4.5:1 | pass |
| `text-secondary` label | 8.43 on white | 10.58 on neutral-800 | 4.5:1 | pass |
| `text-error` message | 6.28 on white | 6.71 on neutral-800 | 4.5:1 | pass |
| `text-neutral-disabled` on `bg-subtle` (disabled value) | neutral-500 on neutral-50 4.78 | disabled-grey on neutral-800 4.41 | 3:1 (disabled) | pass |
| `text-disabled` on `bg-subtle` (rejected) | neutral-400 on neutral-50 **2.49** | neutral-500 on neutral-800 3.19 | 3:1 (disabled) | **fails in light**, so not used for field values |
| `border-strong-disabled` | neutral-200 on white 1.24 | disabled-grey on neutral-800 4.41 | exempt (disabled) | decorative, as on Button |
| `border-default` (read-only edge) | neutral-200 on white 1.24 | neutral-700 on neutral-800 1.27 | read-only: see note | the `bg-subtle` fill marks the field in light; in dark `bg-subtle` equals `bg-surface`, so a read-only field on a dark card shows only a faint edge. Open question in [input.md](input.md) |

Figma values being replaced (audit §8.1): Input border Neutrals200 1.24:1 (#38), Text area border Gray/300 1.47:1 (#39), error border Error200 2.01:1 (#40), error text Error 4.34:1 (#19), focus ring `#D7D3F4` 67% (1.45:1 or less, the pattern of #42), value text Neutrals500 (it is styled like a placeholder: `374:4376` "olivia@untitledui.com" in `#637083`).

### 4. Label, helper, error: layout and spacing

```
Label (required)           caption-medium, text-secondary; marker text-muted
  space-8
[ field box ]
  space-8
⚠ Error message            caption-medium, text-error, icon `status-error` icon-16   (only when invalid)
  space-4
Helper text                caption-medium, text-muted
```

| Gap | Token | Figma today |
|---|---|---|
| Label to field | `space-8` | 6 on Disabled/Hover/Destructive (`374:4253`, `374:4278`, `374:4331`), 8 on Focused (`374:4304`): the label jumps 2px on focus (recheck I3) |
| Field to first message line | `space-8` | 8 (variant gap, `374:4356`) |
| Error to helper | `space-4` | n/a (Figma shows one or the other) |
| Between fields in a form | `space-24`; two related fields side by side (first and last name) `space-16` | n/a |
| Label row: label to marker | `space-4` | fixed 126x20 frame, the marker hand-placed at x 115 (recheck I4) |

- Label and helper use `caption-medium` (DESIGN.md type table: "Field label, helper text"). They differ by colour: label `text-secondary`, helper `text-muted`. Figma labels are Neutrals500 (`374:4358`), which is `text-muted`; DESIGN.md puts field labels on `text-secondary`, one step darker.
- Figma helper text is 12/20 400 (`374:4388`, `374:4355`) on inputs and 14/20 400 `Gray/600` on text areas (`374:4443`); Sandra's is 12/14 (`612:15969`). There is no 12px style; all become `caption-medium`.
- The label wraps onto more lines; it is never truncated. Messages wrap too.
- Order: the error sits directly under the field (nearest the problem), the helper stays visible under it, because the helper usually says how to fix the error ("8 digits, on your membership card").

### 5. Required and optional

- Figma: an "(Required)" text plus a red `.` drawn at 34px with a 0px line height (`374:4360`, `374:4361`), and a separate `Optional` boolean that defaults to true. audit §8 #24 and recheck I4 flag the fake character.
- Decision: a `required` prop sets the native `required` and `aria-required="true"` and adds the visible marker "(required)" from the translation files, in `text-muted`, after the label with `space-4`. No red asterisk: a symbol alone means nothing to a screen reader or to a first-time user, and the colour adds nothing.
- Forms turn off browser validation bubbles (`noValidate` on `<form>`) and show RSSB errors instead.
- Whether RSSB marks the required fields or the optional ones is a product-wide content decision (open question in every brief that has a label; asked once here).

### 6. Error pattern

1. Validate on submit, and on blur for a field the person has already left once. Never on every keystroke. Clear the error as soon as the value becomes valid.
2. The field gets `aria-invalid="true"` and `border-error`.
3. The message sits under the field with the `status-error` icon (decorative, `aria-hidden`) and says what happened and how to fix it ("Enter your member ID as it appears on your card: 8 digits"), never "Invalid input". Colour is never the only signal: the icon and words carry it.
4. `aria-describedby` on the control lists the error id first, then the helper id, so the error is read first.
5. On submit with errors, focus moves to the first invalid field. A form with more than three fields also shows an error summary at the top that links to each field (a Form / ErrorSummary component is not in this wave; flagged as a gap).
6. Group controls (checkbox group, radio group) put the error under the group legend, `aria-describedby` on the `fieldset`, and `border-error` on each box in the group.

### 7. Focus ring

Same rule as Button and DESIGN.md: keyboard focus shows an outline of `focus-ring-width` (2px) in `border-focus`, `focus-ring-offset` (2px) away. Text fields also switch their border to `border-primary`. Checkbox, radio and switch draw the ring around the box, track or circle, not around the label. Figma's "Focused" states draw a 3px `#D7D3F4` 67% spread ring (`374:4310`, `307:76789`, `2220:941` at `#3725C7` 10%), 1.2 to 1.45:1 on white: replaced, as on Button (DIFF #5).

### 8. Selection controls share one look

Checkbox, Radio and Switch share box tokens, the label row and the error pattern:

- Box sizes (proposed): `selection-sm-size` 16, `selection-md-size` 20. Default `md`. Label at `sm` `caption-medium`, at `md` `content-accent` (Figma 14/20 500 and 16/24 500).
- Box to label gap: `space-8` (sm), `space-12` (md), as Figma (8 sm, 12 md).
- The box aligns with the first line of the label: offset `space-2` down (16 box in a 20 line; 20 box in a 24 line).
- The whole row (box + label + supporting text) is the hit area; the box alone is never the only target. Minimum target 24x24 (WCAG 2.5.8), `space-24`.
- Unchecked `bg-surface` + `border-strong`; hover `bg-primary-subtle` + `border-primary`; checked `bg-primary-subtle` + `border-primary` with the mark in `border-primary`; disabled `bg-subtle` + `border-strong-disabled`, mark and label `text-neutral-disabled`; error `border-error`.

### 9. Icons

Iconsax linear names from `specs/icon.spec.json`, drawn by `<Icon>`; never Solar (`solar:magnifier-outline` `2220:779`, `solar:close-circle-bold-duotone` `2220:940`), vuesax bulk (`Profile` `374:4364`, `Tick` `374:4377`) or the two-tone `search icon` `2249:8083` (audit §8 #39).

| Use | Icon name |
|---|---|
| Select chevron | `chevron-down` |
| Search | `search-normal` |
| Clear field | `close-circle` |
| Error message | `status-error` (the octagon; Iconsax's `danger` is the warning triangle) |
| Selected option | `tick-circle` |
| Show / hide password (Input trailing button) | `eye`, `eye-slash` |
| Phone, ID, money (leading icons, optional) | `call`, `personalcard`, `money` |

Gap: Iconsax free has no bare check mark, so the checkbox tick and indeterminate bar are drawn by the Checkbox itself (like the Button spinner), not taken from `<Icon>`.

### 10. Translated text

All copy (labels, placeholders, helper, errors, "(required)", "Clear search", option labels) comes from the translation files in Kinyarwanda, English and French. Labels wrap; fields fill their container; nothing has a fixed width; the Select trigger truncates its current value on one line (the open list shows the full text). Set `lang` on any passage in another language.

### 11. Placeholders

A placeholder is an example, never the label and never instructions (it disappears on typing and is low contrast by design). "e.g. 0788 123 456" is fine; "Enter your phone number" belongs in the label.

## Tokens proposed by this wave (none exist yet)

| Token | Value (light / dark) | Used by | Reason |
|---|---|---|---|
| `control-sm-height` / `control-md-height` / `control-lg-height` | 36 / 40 / 48px | Input, Select trigger, SearchField, OTP cell | Size parity; Button heights are named for Button only. Same values as `button-*-height` |
| `border-primary` | primary-600 `#3725c7` / primary-300 `#afa8e9` | field border on hover and focus, open Select trigger; checked checkbox and radio border and mark; edge of the switch track when on | Figma uses `Primary/Primary` for all of these. `border-focus` has the same values but is "Focus ring (only)" in DESIGN.md, and `text-link` is a text role. 9.33:1 light, at least 5.75:1 dark |
| `selection-sm-size` / `selection-md-size` | 16 / 20px | Checkbox and Radio box | Figma sm 16 / md 20; `icon-16` and `icon-20` are icon boxes |
| `selection-mark-width` | 2px | Checkbox tick and indeterminate bar stroke | Figma check strokes 1.67 / 2.0 (`306:74835`); no stroke token exists |
| `switch-sm-width`, `switch-sm-height`, `switch-md-width`, `switch-md-height` | 32 / 16 / 40 / 20px | Switch track | Figma Toggle sm 32x16, md 40x20 (`440:34794`, `441:14433`) |
| `menu-max-height` | 288px | Select list, DropdownMenu content | Figma menu 272 (`301:54877`); 288 = 7 rows of 40 + `space-4` top and bottom |
| `menu-min-width`, `menu-max-width` | 192px / 320px | DropdownMenu content (Select list min width is the trigger's) | No width tokens exist; 320 is Figma's menu width (`301:54877`); 192 keeps a menu opened from an icon-only Button readable |

Usage notes to widen (no new values):

| Token | Add to its usage |
|---|---|
| `text-neutral-disabled` | Value of a disabled field; label of a disabled checkbox, radio, switch or menu item (4.78:1 light on neutral-50, 4.41:1 dark). `text-disabled` stays for other disabled labels, but it is 2.49:1 on `bg-subtle` in light |
| `border-strong-disabled` | Border of a disabled field, checkbox, radio or switch |
| `bg-subtle` | Disabled and read-only fields and selection boxes (it already names "disabled text areas") |
| `bg-primary-subtle` | Checked checkbox or radio fill; hovered and keyboard-active menu option |
| `text-link` | Label of the hovered, keyboard-active or selected menu option |
| `border-error` | Checkbox, radio and OTP cell in error (today: "Input and text area border") |
| `bg-primary`, `text-on-primary` | Switch track when on; the thumb on it |
| `icon-default` | Switch thumb when off |
| `space-2` | Offset that aligns a checkbox or radio box with the first line of its label |

## Cross-cutting Figma findings that touch every form control

| Finding | Source | Resolution |
|---|---|---|
| The canonical Input nests draft components: Sandra's Badge, Checkbox `306:75002`, menu item `295:14016`, `_Scroll bar` `295:14044` and the `Input dropdown menu` `301:54877` | recheck C8, X1, Part 3 #5 | Code has one Select (with its own list) and one Checkbox; the Input does not contain a menu, a badge, an avatar or a payment card |
| Three copies of the checkbox set: Sandra `306:75843` (+ base `306:74839`), Eric's `1346:16947` instanced in his docs | audit §8 #32 | Sandra's `306:75843` is the source; Eric's frames are documentation of a copy |
| Nothing in the form drafts is bound to a spacing or radius variable; Eric's are bound to nothing | audit §8 #22, §6.4 | Every value maps to a token below |
| Text styles not applied (`374:4358`, `375:2967`) | audit §8 #23 | Code uses the type tokens |
| Strokes on "200 shades" (Sandra's note) | audit §8 #30 | Control edges use `border-strong`; 200 shades only for decorative edges |
| Off-grid spacing 10/14/6 in fields and items | audit §8 #11, recheck I8, D5 | 4px grid tokens |

## Figma requests made for these briefs

All GET, token never printed or stored. Log without credentials: `audit/raw/rest/briefs/requests.log`.

1. `GET /v1/files/wXMuCSXqDHWSS7UnEGMVko/nodes?ids=305:73891,2220:945,2230:697,1428:14178,1454:26904,1454:27272,443:22671,2249:8083` → 200, saved as `audit/raw/rest/briefs/nodes-forms-drafts.json`.
2. `GET /v1/images/wXMuCSXqDHWSS7UnEGMVko?ids=306:75843,2220:945,2230:697,443:22713,1453:14069,1454:27272,1454:26904,2249:8083&format=png&scale=2` → 200, links saved as `audit/raw/rest/briefs/images-forms-scale2.json`.
3. Eight PNG downloads from the image CDN links (no token sent) into `audit/briefs/shots/`.

Two `api.figma.com` requests in total, no 429. Canonical Input and menu item came from the existing cache (`audit/raw/rest/nodes-components-a.json`, `nodes-sandra-dupes.json`) and renders (`audit/shots-2/374-4251@2x.png`, `audit/shots-2/375-2961@2x.png`).

## Renders

| Node | File |
|---|---|
| Input "Component 4" `374:4251` | [../shots-2/374-4251@2x.png](../shots-2/374-4251@2x.png) |
| Menu item `375:2961` | [../shots-2/375-2961@2x.png](../shots-2/375-2961@2x.png) |
| `_Scroll bar` `375:3011` | [shots/375-3011@2x.png](shots/375-3011@2x.png) |
| Checkbox / Radio / Check circle / Toggle `306:75843` | [shots/306-75843@2x.png](shots/306-75843@2x.png) |
| Eric's checkbox states `1453:14069` | [shots/1453-14069@2x.png](shots/1453-14069@2x.png) |
| Eric's Radio docs `1454:26904` | [shots/1454-26904@2x.png](shots/1454-26904@2x.png) |
| Eric's Toggle docs `1454:27272` | [shots/1454-27272@2x.png](shots/1454-27272@2x.png) |
| Eric's Input / OTP `2220:945` | [shots/2220-945@2x.png](shots/2220-945@2x.png) |
| Sandra's OTP slots `443:22713` | [shots/443-22713@2x.png](shots/443-22713@2x.png) |
| Eric's Search `2230:697` | [shots/2230-697@2x.png](shots/2230-697@2x.png) |
| search icon `2249:8083` | [shots/2249-8083@2x.png](shots/2249-8083@2x.png) |

## Open questions shared by all form briefs

1. **Required or optional marker.** Mark required fields "(required)" (Figma's choice, used in these briefs) or mark the optional ones "(optional)" (fewer marks in forms where most fields are required)? One rule for every RSSB product.
2. **Draft ownership.** Sandra's Checkbox/Radio/Toggle `306:75843` is taken as the source over Eric's copy `1346:16947`, and Eric's Input `2220:945` / Sandra's OTP modal `443:22713` are both used for OTP. Confirm, so the drafts can be promoted to CHECK BOX & TOGGLES `20:22` and FORMS ✅ `20:44` (both empty today).
