# Decisions for builders: form controls (wave C1)

What to build for Input, Textarea, Select, DropdownMenu, Checkbox, Radio, Switch, SearchField and OtpInput. Each decision overrides the matching line of its brief in `audit/briefs/` (and of `audit/briefs/README-forms.md`) where they differ; everything a decision does not mention stays as the brief says. Evidence is in the benchmark named in brackets (`audit/benchmarks/<file>.md`, section; `README` = [README-benchmarks-forms.md](README-benchmarks-forms.md)). Visual values stay RSSB's (tokens in `tokens/tokens.json`, rules in `DESIGN.md`); these decisions change behaviour, structure and a few state colours where usability needs it.

`PROPOSED:` = a token already proposed in `audit/briefs/README-forms.md` and not yet approved.

## Cross-cutting (every field and selection control)

- **D-F1 Label above, always visible.** Never floating, never a placeholder as the label. [README X1]
- **D-F2 Order: label → hint → error → control.** Hint `space-4` under the label, error `space-4` under the hint, control `space-8` under the last of them; the Textarea count is the only text below the box. `aria-describedby` = error id, then hint id. Replaces README-forms §4 (helper and error were below). [README X2]
- **D-F3 Required and optional, both in words.** `required` → "(required)"; not required → "(optional)"; `text-muted`, `space-4` after the label, from translation files. No asterisk, no red dot. `hideNecessity` only on sign-in forms; SearchField and OtpInput never show it; groups show it on the legend only. [README Q1]
- **D-F4 Validation timing.** On submit: validate all; forms with > 3 fields show the error summary and focus it, shorter forms focus the first invalid field. On blur: format check only for a field that has a value; empty required fields are flagged only on submit. Once in error: re-validate on every change and clear as soon as valid. Never while typing a not-yet-invalid value. [README X4]
- **D-F5 Error markup.** `status-error` icon (the octagon; `aria-hidden`) + message in `text-error` + visually hidden translated "Error:" prefix; control gets `aria-invalid` and `border-error`; never clear what the person typed; specific wording, no "invalid" / "This field is required". [README X5]
- **D-F6 Never disable a form's submit button** to signal incomplete input. [README X6]
- **D-F7 Field box.** `bg-surface`, 1px `border-strong`, `radius-md`, no shadow; hover `border-primary` (`PROPOSED`); focus `border-primary` + 2px `border-focus` outline 2px away; error `border-error`; disabled `bg-subtle` + `border-strong-disabled` + `text-neutral-disabled`. As README-forms §2–§3. [README X7]
- **D-F8 Read-only = no fill.** Transparent (shows its surface) in light and dark, `border-default` edge, value `text-primary`, focusable, label `text-secondary`. Not `bg-subtle` (that is disabled). No new dark token. Review screens use a summary list (gap), not read-only fields. [README Q4; input §5.2]
- **D-F9 Sizes.** sm 36 / md 40 / lg 48 (`control-*-height`, `PROPOSED`); md default; mobile product forms use `lg`; `sm` only in pointer-first desktop tables and toolbars. [README X8]
- **D-F10 In-field actions belong to the field.** No `xs` Button and no generic `trailingAction` slot. The action's hit area is a square as tall as the box inside its border (34 / 38 / 46), icon `icon-16` (sm) / `icon-20`, `icon-strong`, hover `bg-muted` on a `radius-sm` square inset `space-4`. [README Q3]
- **D-F11 Selection rows.** Box / circle / switch + label + description form one target; each option row ≥ 40 tall (`control-md-height`); spacing between options comes from row padding, not margins. [README X12]
- **D-F12 Selection "on" look = solid indigo.** Checked checkbox, checked radio and on switch: fill `bg-primary`, mark / dot / thumb `text-on-primary`; hover `bg-primary-hover`; dark theme adds a 1px `border-primary` edge (primary-600 is 1.72:1 on `neutral-800`); disabled on: `bg-primary-disabled` + `text-on-primary-disabled`. Unchecked: `bg-surface` + `border-strong`, hover `border-primary` with no fill change. Replaces README-forms §8's `bg-primary-subtle` checked fill. [README Q2; checkbox §3]

## Input (brief `audit/briefs/input.md`)

- **D-I1 Layout and markers** per D-F1–D-F3; error and hint above the box. [input §3]
- **D-I2 Password.** `type="password"` renders a text button "Show" / "Hide" (translated) in `text-link`, per D-F10 geometry; its accessible name changes with the state ("Show password" / "Hide password"); **no `aria-pressed`**; a polite status says "Your password is shown" / "hidden"; `spellCheck={false}`, `autoCapitalize="off"`. [input §3.4, §4]
- **D-I3 No fixed country code.** Phone fields: `type="tel"`, `autoComplete="tel"`, no `leadingText="+250"`; accept local and international formats; hint "For a number outside Rwanda, start with + and the country code"; no masking, no reformatting. [input §5.3]
- **D-I4 Units in the label.** `leadingText` / `trailingText` stay as visual affixes but are `aria-hidden`; the label carries the unit ("Contribution amount in RWF"). Drop the hidden `aria-describedby` span. [input §3.6]
- **D-I5 Remove `trailingAction`.** Only the built-in password toggle (and SearchField's clear) live inside a box. [input §6]
- **D-I6 Width by expected length** is allowed through layout `className` (width only) for known-length values; full width stays the default. [input §3.8]
- **D-I7 Keep from the brief:** native input, `inputMode="numeric"` for IDs and amounts (never `type="number"`), `autoComplete` values, placeholder only as an example (prefer the hint), no loading spinner, no valid-state tick. [input §4]

## Textarea (brief `audit/briefs/textarea.md`)

- **D-T1 Soft limit.** `characterLimit` replaces `maxLength` + `showCount`: typing and pasting past the limit is allowed; over the limit the count is `text-error`, the box `border-error`, and submit shows "{Label} must be {n} characters or less". [textarea §3.2]
- **D-T2 Count below the box, in words.** "You have {n} characters remaining" / "You have {n} characters too many", `caption-medium` `text-muted`, start-aligned, `space-8` under the box; optional `countThreshold` (0–1) hides it until near the limit, and then the hint states the limit. [textarea §3.3]
- **D-T3 Count announcement** via a polite live region after typing pauses (~1 s debounce), replacing the 50 / 20 / 0 thresholds. [textarea §3.4]
- **D-T4 Keep:** `rows` 4, auto-grow to `maxRows` else vertical resize, Enter adds a line, no `size` prop, padding `space-8` / `space-12`. Prefer auto-grow on mobile. [textarea §3.5]

## Select (brief `audit/briefs/select.md`)

- **D-S1 Native `<select>`.** Build Select on the native element inside the field box (`appearance: none`, `chevron-down` drawn at the end, `aria-hidden`); the OS / browser renders the list. Drop Radix Select and the custom listbox. [select §3]
- **D-S2 Placeholder** = first `<option value="" disabled>` with "Select a {noun}" (translated); never a valid answer; no pre-selection for questions, defaults allowed for settings. [select §3.3]
- **D-S3 Options are text.** `SelectItem` → `<option>`, `SelectGroup` → `<optgroup label>`; remove `SelectItem.description`, `SelectItem.leadingIcon`, `SelectSeparator`; no chevron rotation. `leadingIcon` on the trigger stays. [select §4]
- **D-S4 When to use (spec rule).** 2 options, or 3–7 options people compare → RadioGroup; 8+ scannable options → Select; hundreds or searched-for → Combobox (gap, later wave); several choices → checkboxes. [select §3.5]
- **D-S5 Menu tokens** (`menu-max-height`, `menu-min-width`, `menu-max-width`) are DropdownMenu-only. [select §6]

## DropdownMenu (brief `audit/briefs/dropdown-menu.md`)

- **D-M1 Item height.** Min 40 (`control-md-height`) for fine pointers, 48 (`control-lg-height`) under `@media (pointer: coarse)`. [dropdown-menu §3.2]
- **D-M2 Destructive = data loss only.** `variant="destructive"` (red) only for actions that delete or remove data; last item, after a separator, names the object when short ("Remove Uwase"), opens a confirmation. Sign out is a default item, last, after a separator. [dropdown-menu §5]
- **D-M3 Icons all or none** within one menu (spec rule). [dropdown-menu §3.3]
- **D-M4 Actions only.** Never a form value picker (Select) or app navigation (SideNav); no sub-menus in v1. [dropdown-menu §3.6–3.7]
- **D-M5 Alignment.** Documented default for row and avatar menus: `align="end"`; `start` under left-aligned buttons. [dropdown-menu §3.8]
- **D-M6 Keep the rest of the brief:** APG Menu Button on Radix, one highlighted look (`bg-primary-subtle` + `text-link` + inner focus outline for keyboard), `description`, `DropdownMenuCheckboxItem`, separators, widths and max height, native scroll bar. [dropdown-menu §4]

## Checkbox (brief `audit/briefs/checkbox.md`)

- **D-C1 Checked look** per D-F12: `bg-primary` box, white drawn tick (`selection-mark-width`); indeterminate = white bar on `bg-primary`. [checkbox §3.1]
- **D-C2 Hover** unchecked: `border-primary` only; checked: `bg-primary-hover`. [checkbox §4]
- **D-C3 Row target** ≥ 40 per D-F11; box stays 16 / 20. [checkbox §3.2]
- **D-C4 Group:** fieldset + legend (the question; may be the page heading), hint under the legend, group error under the hint and above the options, "(required)"/"(optional)" on the legend only. [checkbox §3.3]
- **D-C5 Exclusive "None of these".** `Checkbox.exclusive` on one option in a group: shown last after the word "or", checking it clears the others and vice versa. [checkbox §3.4]
- **D-C6 Disabled checked:** `bg-primary-disabled` box + `text-on-primary-disabled` tick; disabled unchecked as the brief. [checkbox §4]
- **D-C7 Never pre-checked** for questions or consent; conditional reveal only for a follow-up question, announced. [checkbox §3.6–3.7]

## Radio (brief `audit/briefs/radio.md`)

- **D-R1 Checked look** per D-F12: `bg-primary` circle with a `text-on-primary` centre dot (6 sm / 10 md). [radio §3.1]
- **D-R2 Hover** unchecked: `border-primary` only. [radio §4]
- **D-R3 Horizontal only for exactly two short options**; vertical otherwise; horizontal wraps to vertical below `breakpoint-sm`. [radio §3.3]
- **D-R4 Radio at the start** of the label in RadioGroup; radio-at-end list rows and selectable cards are a later component. [radio §3.2]
- **D-R5 Keep:** no pre-selection for questions (offer "I do not know" where valid), one tab stop with arrow keys, group error above the options, ≤ 7 options else Select. [radio §4]

## Switch (brief `audit/briefs/toggle.md`)

- **D-W1 On:** `bg-primary` track + `border-primary` edge + white thumb with a drawn `bg-primary` tick; on hover `bg-primary-hover`; disabled on `bg-primary-disabled` + `text-on-primary-disabled` thumb, tick `bg-primary-disabled`. [toggle §3.1]
- **D-W2 Off:** `bg-surface` track + `border-strong` + `icon-default` thumb, no tick; hover edge `border-primary`. No "On"/"Off" words. [toggle §3.3]
- **D-W3 Settings rows:** label and description at the start, switch at the end (`labelPosition="start"`); `end` only for a single inline switch. [toggle §3.2]
- **D-W4 Widen Button state tokens** (`bg-primary-hover`, `bg-primary-disabled`, `text-on-primary-disabled`) to "primary-filled controls". [toggle §5.1]
- **D-W5 Keep:** applies at once, `loading` while saving, revert + status message on failure, never in a form with Submit, `role="switch"`, Space / Enter. Check circle = `tick-circle` status icon, no component. [toggle §4, §5.2]

## SearchField (brief `audit/briefs/search-field.md`)

- **D-Q1 Clear** per D-F10 (hit area = box height), shown only with a value, `aria-label` "Clear search", focus back to the input. [search-field §3.1]
- **D-Q2 Magnifier at the start, decorative.** A submit action is an RSSB Button "Search" outside the field at the same `size`; no magnifier button inside. [search-field §3.2]
- **D-Q3 Placeholder names what can be searched** ("Member ID or name"); the hidden label is specific ("Search members"). [search-field §3.3]
- **D-Q4 Keep the brief:** field box, `<search>` landmark (`landmark={false}` inside other landmarks), Esc clears, Enter searches, browser cancel button hidden, results in `role="status"` with 300ms debounce, sizes 36 / 40 / 48. [search-field §4]

## OtpInput (brief `audit/briefs/otp-input.md`)

- **D-O1 Keep the model:** one `<input type="text" inputMode="numeric" autoComplete="one-time-code">` drawn as cells, visible label "Verification code", helper above the cells. [otp-input §3, §4]
- **D-O2 Grouping:** 6 → 3 + 3, 8 → 4 + 4, `space-16` between groups, `space-8` between cells; no dash character. [otp-input §3.1]
- **D-O3 Size:** `lg` default (48 cells; 336 wide for 6 digits); shrink evenly to a 40 minimum, never wrap. [otp-input §3.7]
- **D-O4 Auto-verify:** `onComplete` starts verification when the last character arrives (typed or autofilled); the Verify Button stays visible and shows `loading`; new prop `verifying` makes the cells read-only and draws them `bg-subtle` + `text-neutral-disabled`. On failure: focus stays, digits kept, error shown above the cells. [otp-input §5.2]
- **D-O5 Default `length={6}`**, numeric; 4 / 5 / 8 and `charset="alphanumeric"` stay available. [otp-input §5.1]
- **D-O6 Composition rules (spec):** a "Change number" link beside the helper; countdown text "You can ask for a new code in 0:45" then a tertiary Button "Send a new code"; USSD route in the helper where the service supports it; timer status updates at 1 min, 30 s and expiry only. [otp-input §3.2, §3.5]

## Tokens and usage notes (summary)

| Token | Action | For |
|---|---|---|
| `control-sm/md/lg-height` | keep proposal (`PROPOSED`) | fields, OTP cells, field-action squares, menu items |
| `border-primary` | keep proposal (`PROPOSED`) | hover / focus edges; dark-theme edge of checked / on controls |
| `selection-sm-size`, `selection-md-size`, `selection-mark-width` | keep proposals | checkbox, radio; mark also used for the switch-thumb tick |
| `switch-*-width/height` | keep proposals | switch track |
| `menu-min-width`, `menu-max-width`, `menu-max-height` | keep proposals, DropdownMenu only | |
| `bg-primary`, `bg-primary-hover`, `bg-primary-disabled`, `text-on-primary`, `text-on-primary-disabled` | widen usage to "primary-filled controls" | checked checkbox / radio, on switch |
| `bg-primary-subtle` | do **not** widen for checked boxes; keep for menu highlight | |
| `bg-subtle` | widen for disabled fields and verifying OTP cells only (not read-only) | |
| `border-default` | widen: "edge of a read-only field" | |
| `text-neutral-disabled`, `border-strong-disabled`, `border-error` | widen as README-forms says | |
| new tokens | none | no `button-xs-*`, no dark read-only fill |

## Escalations for the user

1. **Figma draft ownership (README-forms Q2).** Code follows these decisions, not either draft; which draft is promoted to CHECK BOX & TOGGLES `20:22` and FORMS ✅ `20:44` in Figma is a team governance call. [README, Escalations]

Facts for engineering to confirm (not design decisions): the one-time-code length each RSSB service sends (default 6); when a searchable Combobox (long lists, member lookup) is scheduled.

## Button flags (for the Button owner; no user decision reopened)

- **B1** Disabled-with-reason buttons use native `disabled`, so the linked reason is unreachable by keyboard and screen readers; consider a focusable `aria-disabled` variant. [README, Button sanity check]
- **B2** The destructive confirm button is outlined; Carbon, Atlassian, Polaris and GOV.UK fill the confirming destructive action. [README, Button sanity check]
- **B3** Note in the spec that `sm` (36) is for pointer-first layouts; mobile toolbars use `md`. [README, Button sanity check]
