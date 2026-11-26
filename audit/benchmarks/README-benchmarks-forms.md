# Wave C1 benchmarks: form controls

UX benchmark of the nine form controls briefed in `audit/briefs/README-forms.md`. The Figma file is the RSSB taste reference (indigo `#3725C7`, DM Sans, radius 8, 4px grid); its UX choices are tested here against best-in-class products and design systems and replaced where a better standard exists. Decisions the user already made stand (Button: Tertiary separate from Ghost, loading = spinner + label, disabled tinted per variant; sizes S36 / M40 / L48; radius 8; indigo primary; DS in English, products in Kinyarwanda / English / French).

The builder's list is [DECISIONS-forms.md](DECISIONS-forms.md). Per-component evidence:

| Component | Benchmark | Brief |
|---|---|---|
| Input | [input.md](input.md) | `audit/briefs/input.md` |
| Textarea | [textarea.md](textarea.md) | `audit/briefs/textarea.md` |
| Select | [select.md](select.md) | `audit/briefs/select.md` |
| Dropdown menu | [dropdown-menu.md](dropdown-menu.md) | `audit/briefs/dropdown-menu.md` |
| Checkbox | [checkbox.md](checkbox.md) | `audit/briefs/checkbox.md` |
| Radio | [radio.md](radio.md) | `audit/briefs/radio.md` |
| Switch | [toggle.md](toggle.md) | `audit/briefs/toggle.md` |
| Search field | [search-field.md](search-field.md) | `audit/briefs/search-field.md` |
| OTP input | [otp-input.md](otp-input.md) | `audit/briefs/otp-input.md` |

## Method

- **Mobbin**: standard search only (no `mode=deep`), finance category where the taxonomy allowed it, iOS and web. Every screen cited was opened with `mobbin_get_screen_detail` and described from the image. Links use `https://mobbin.com/screens/<screen id>`. Nothing was saved, collected, commented or recorded to the Mobbin account. Calls are logged at the end of this file.
- **Design systems and research**: pages fetched on 2026-11-25 and quoted in each benchmark. Material 3, Apple HIG and Polaris pages are rendered by JavaScript and returned no text to the fetcher; where they are cited, the fact comes from their published specs and is marked *(not re-fetched)*. Every decision in this wave also has at least one fetched source behind it.
- **Contrast**: computed from `tokens/tokens.json` hex values (WCAG 2.x relative luminance), same method as the briefs.

## Cross-cutting decisions (all nine components)

These replace parts of `audit/briefs/README-forms.md` §4–§8. Each component benchmark refers back here as X1–X12.

### X1. Label above the field, always visible

Label above, never floating inside the box, never a placeholder standing in for a label.
- GOV.UK text input: "the label should be visible", put labels "above the text input"; placeholder must not replace a label (disappears on typing, not read by all screen readers, low contrast). Primer forms: "Placeholder text is never an acceptable substitute for a label." USWDS text input: "Avoid using placeholder text".
- Mobbin: label above in Marcus, Quo, Coinbase, Airwallex, Monarch, Gusto; labels inside the box (floating or placeholder-as-label) in Monzo, Square and Wealthfront. The in-box versions shrink the label to a caption once filled (Monzo, Square) or lose it entirely (Wealthfront's "Create password" vanishes on typing).
- **Keep** (Figma and brief already do this).

### X2. Order: label → hint → error → field (change)

The brief puts helper and error **under** the field. GOV.UK places hint text between label and input and the error message "after the question text and hint text", i.e. above the input; only the character count sits below a text area ("clearly separate from any hint text or error message above the textarea"). Material and Carbon put helper and error below; the inspected products are split (Square, Monarch, Wealthfront below; Marcus and Coinbase put instructions above the fields).

Chosen for RSSB users: **above**. On a phone the focused field scrolls to just above the soft keyboard, and the autofill bar or suggestion panel opens directly under the field; text below the field is the first thing hidden. A hint above is read before typing (the format of a member ID matters before the first digit), and screen-magnifier users reading down the page meet the hint and the error before the box. `aria-describedby` order stays error, then hint.

```
Label (required)               caption-medium, text-secondary; marker text-muted
Hint                           caption-medium, text-muted          space-4 under the label
⚠ Error message                caption-medium, text-error + danger  space-4 under the hint
[ field box ]                                                       space-8 above the box
120 of 500 characters          (Textarea count only)                space-8 under the box
```

### X3. Required and optional: mark both, in words (answers README Q1)

See "Four questions" below. Every field with a label shows "(required)" or "(optional)" after the label, from translation files, `text-muted`. No asterisks.

### X4. When to validate: on submit, plus late inline checks (refines README §6.1)

Sources disagree. GOV.UK validation pattern: "Do not validate when the user moves away from a field", validate on submit. NN/g: show an error once "the user has finished with the field and moved to the next field". USWDS: "Only show error validation messages or stylings after a user has interacted with a particular field." Primer: validate on submit by default; once an input is invalid, re-validate as the user types. Baymard (inline validation research) supports late inline checks.

Chosen for RSSB: RSSB forms are long (employer declarations, claims) and a full page of errors after submit is costly for members with low digital confidence, but premature errors are worse.
1. On submit: validate everything, show the error summary at the top (forms with more than three fields) and move focus to it (GOV.UK); short forms move focus to the first invalid field.
2. On leaving a field **that has a value**: check its format only (phone, national ID, amount). An empty required field is never flagged on blur, only on submit (nobody is told off for tabbing through).
3. Once a field shows an error, re-check on every change and remove the error the moment the value is valid ("reward early").
4. Never validate while the person is still typing a value that has not yet been in error.

### X5. Error message wording and markup

GOV.UK error message: say what went wrong and how to fix it; avoid "This field is required", "invalid", "please", "sorry"; reuse the label's words; do not clear what the person typed; a visually hidden "Error:" prefix (translated). NN/g: icon beside the message so colour is not the only cue. Mobbin: Square and Monarch use icon + red text + red border; Monarch's "This field is required" is the generic message GOV.UK rejects. **Keep** the brief's icon + `text-error` + `border-error`; **add** the visually hidden translated "Error:" prefix.

### X6. Never disable the submit button

Primer: "Disabled buttons are discouraged"; Atlassian: don't disable submit when required fields are incomplete. Mobbin shows the opposite habit (Monarch, Wealthfront, Coinbase, Zopa, DoorDash grey out the CTA until valid), which leaves people unable to learn what is missing. Already Button rule 6; restated for every form control.

### X7. Field box

One box for Input, Textarea, Select, SearchField and OTP cells: `bg-surface`, 1px `border-strong`, `radius-md`, no shadow. Hover `border-primary`; focus `border-primary` + 2px `border-focus` outline 2px away; error `border-error`. Keep the brief (README §2–§3). The inspected products that fill fields grey with no visible edge (DoorDash, Airwallex, Pi, Figma's Eric drafts) fail WCAG 1.4.11; RSSB's outlined box is also what Marcus, Quo, Coinbase and Gusto ship.

### X8. Sizes on mobile

Size parity stays sm 36 / md 40 / lg 48. Mobile product forms use `lg` fields (48) to match the `lg` Button already used for the main mobile action (DESIGN.md size rule). Evidence: inspected mobile finance fields are 48–60pt tall (Marcus, Monzo, Coinbase iOS); Apple HIG's minimum touch target is 44pt *(not re-fetched)*. `md` stays the default on desktop; `sm` desktop tables only (14px text zooms on iOS).

### X9. In-field actions are part of the field (answers input Q1)

See "Four questions".

### X10. Read-only fields (answers input Q2)

See "Four questions".

### X11. Selection controls: solid checked style (answers checkbox Q1)

See "Four questions".

### X12. Selection rows are big targets

The whole row (box + label + description) is the target, and each option row is at least 40 tall (`control-md-height`) on every size so that stacked options have no dead gaps between targets: spacing between options is padding inside the row, not margin. WCAG 2.5.8 minimum is 24; GOV.UK uses 40px boxes so its targets are 40+; Carbon: "Having both regions interactive creates a more accessible click target." Mobbin: Zopa wraps its declaration checkbox and label in one bordered card; Oportun and Monzo lay each option out as a full-width row with the radio at the end, so the row reads as the target.

## The four questions

### 1. Required vs optional marking

**Answer: mark both, in words. Required fields show "(required)", optional fields show "(optional)". No asterisk, no form-level "All fields are required" sentence as the only cue.**

| Source | What it says |
|---|---|
| Baymard, [required and optional form fields](https://baymard.com/blog/required-optional-form-fields) (large-scale checkout and account-creation testing) | Mark both. When only optional fields were marked, "32% of users had a validation error from skipping a required field"; at Amazon "44% of users came to a complete stop" where only optional fields were marked. Marking only required fields performed better but users then mistook optional fields for required (bogus data, abandonment). Page-level "Complete all fields unless they say 'optional'" was overlooked. Scope: long forms; short sign-up forms less affected. |
| USWDS, [form](https://designsystem.digital.gov/components/form/) (US government) | Mark required fields (red asterisk + key at the top + `required`) **and** "Mark optional fields with '(optional)'": both marked. |
| NN/g, [required fields](https://www.nngroup.com/articles/required-fields/) | Always mark required fields, even when most are required; "All fields are required" instructions get skipped; marking optional fields too is a "nice perk". Login forms are the exception. |
| GOV.UK, [question pages](https://design-system.service.gov.uk/patterns/question-pages/) | Add "(optional)" to optional fields; "Never mark mandatory fields with asterisks." (GOV.UK avoids optional questions and asks one thing per page, so its forms rarely mix.) |
| Carbon, [text input](https://carbondesignsystem.com/components/text-input/usage/) | Mark the minority: "(optional)" when most are required, "(required)" when most are optional. |
| Atlassian, [form](https://atlassian.design/components/form/usage) | Red asterisk on required fields + legend "Required fields are marked with an asterisk". |
| Mobbin | Marcus: "All fields are required unless stated otherwise." (sentence only). Square: "(Optional)" inside the field. DoorDash: "Required" right-aligned beside the label. Oportun: asterisk in the placeholder ("Select goal frequency \*"). Quo, Coinbase: no markers. |

Why for RSSB: the only empirical evidence (Baymard) measures fewer errors when both are marked, and the two government systems split on asterisks: GOV.UK forbids them, USWDS needs a key to explain them. An asterisk is a symbol members with low digital literacy may not know, it has no Kinyarwanda word, and its meaning lives in a key people skip (Baymard, NN/g). A word explains itself, translates ("(birakenewe)" / "(obligatoire)" come from the translation files), and is read naturally by screen readers. Carbon's "mark the minority" saves ink but makes every form's rule different, which is the inconsistency the DS exists to remove.

Rules: the `required` prop sets the native attribute, `aria-required`, and the "(required)" word; a field without `required` shows "(optional)". `hideNecessity` hides the word only on single-purpose forms where both fields are obviously needed (sign-in: member ID + password; NN/g exception) and on SearchField and OtpInput, which never show it. Group controls carry the word on the legend (GOV.UK), never on each option. Optional fields should be rare: ask only what the service needs (GOV.UK).

### 2. Checked checkbox and radio style

**Answer: solid indigo with a white mark.** Checkbox: `bg-primary` box, white tick (`text-on-primary`). Radio: `bg-primary` circle with a white centre dot. Unchecked stays `bg-surface` + `border-strong`.

| Source | Checked look |
|---|---|
| Material 3 checkbox / radio *(not re-fetched)*, https://m3.material.io/components/checkbox/specs | Checkbox: container filled with primary, check in on-primary. Radio: primary ring + primary dot. |
| Carbon, https://carbondesignsystem.com/components/checkbox/usage/ | Filled dark box, white check (visual in the page images); indeterminate for partial selection. |
| Atlassian, Primer, Polaris *(not re-fetched)* | Filled brand box, white check; radio filled brand with white centre. |
| GOV.UK checkboxes | High-contrast: 40px white box, 2px black edge, thick black tick: maximum contrast rather than tint. |
| Mobbin | Wise web: solid blue box, white tick (table of notification settings). PayPal web: solid blue, white tick; the "select all" header shows a solid indeterminate bar. Revolut web: solid indigo (close to RSSB's indigo) with white tick. Square web: solid black, white tick. Radios: Airwallex (iOS and web) indigo ring + indigo dot; Coinbase web blue ring + dot; Monzo ring + tinted fill + dot. **None of 6 checkbox examples uses a light tint with a coloured tick.** |
| Figma origin | Light primary-50 fill + indigo edge and tick: the Untitled UI kit style the file is built on (the Input still carries the Untitled UI sample "olivia@untitledui.com"). |

Why: checked vs unchecked must be told apart at a glance in long lists (benefits to claim, a table of contributions), on a sunny phone screen, by older eyes. With Figma's style the only difference between checked and unchecked is a thin tick and a 1px edge colour: the primary-50 tint is 1.20:1 against white, so the *area* does not change. Solid indigo changes the whole box (9.33:1 against white) and the white tick is 9.33:1 on it. It stays RSSB: the colour is the same indigo the Primary button uses.

Dark theme: `bg-primary` (primary-600) is only 1.72:1 on a dark card (`neutral-800`), so the checked box also carries a `border-primary` edge (primary-300, 7.33:1), the same fix the brief already uses for the switch track. Disabled checked: `bg-primary-disabled` + `text-on-primary-disabled` mark (Button's disabled-primary pair, 3.53:1 light, 4.35:1 dark).

For the radio, Material / Carbon / GOV.UK use ring + dot, Atlassian / Polaris use a filled circle with a white dot. Both are standard; RSSB takes the filled one so checkbox, radio and switch share one "on" look (`bg-primary` + white mark) and one set of dark-mode and disabled tokens.

### 3. In-field actions (show password, clear): inside the field or an extra-small Button?

**Answer: inside the field, owned by the field. No `xs` Button size.**

| Source | Pattern |
|---|---|
| Carbon text input | Password toggle is the "view icon on the far right of the input field"; clicking it is separate from activating the field. Carbon search: the close icon appears once the user has typed, Space / Enter on it clears, Esc clears. |
| Material 3 *(not re-fetched)* | Trailing icon inside the field (clear, visibility), with a 48dp touch target. |
| GOV.UK password input | A real `<button>` with the visible word "Show" (`aria-label` "Show password"), secondary-button style, in the field's wrapper. |
| Mobbin | Inside the field in every case: Marcus (text "Show", underlined), Square and Wealthfront (eye icon), Monzo (grey clear disc), Melio and Affirm search (×), ANZ Plus search (filled ×). |

Why not a public `xs` Button: the action only makes sense inside a field, an `xs` (24) Button would invite 24px buttons into toolbars and tables where they are too small to tap, and the field must control its geometry (right padding, height). Internal also matches every inspected product and Carbon / Material.

How:
- The hit area is a square as tall as the field box inside its border (34 / 38 / 46 for sm / md / lg), at the end of the box; the icon is `icon-16` (sm) or `icon-20` (md, lg), `icon-strong`, hover fill `bg-muted` on a `radius-sm` square inset by `space-4`. The brief's 24×24 target is the WCAG minimum, not a good phone target (Material 48dp, Apple 44pt).
- **Password**: a text button "Show" / "Hide" (translated) in `text-link`, not an eye icon. GOV.UK and Marcus use the word; the eye / eye-slash pair is ambiguous (does the slashed eye mean "hidden now" or "press to hide"?) and a word needs no learning. The button's name changes with its state ("Show password" / "Hide password"), so **no `aria-pressed`** (the brief had both; APG: a toggle button uses a fixed label with `aria-pressed`, or a changing label, not both). A polite status line says "Your password is shown" / "hidden".
- **Clear** (SearchField only): `close-circle` icon, `aria-label` "Clear search", appears only when there is a value (Carbon), focus returns to the input.
- No other controls inside fields (no generic `trailingAction` slot).

### 4. Read-only fields in dark mode: own fill or subtle?

**Answer: neither a new fill nor `bg-subtle`. A read-only field has no fill in both themes: it shows the surface it sits on, a `border-default` edge and `text-primary` value. Disabled keeps the `bg-subtle` fill.**

| Source | Read-only look |
|---|---|
| Carbon, [read-only states pattern](https://carbondesignsystem.com/patterns/read-only-states-pattern/) | "Fields become transparent"; the border changes "to make the field look less clickable"; text keeps its enabled colour and "should still pass 4.5:1"; stays keyboard-focusable; disabled must not be used for content people need to read. |
| GOV.UK | No read-only input: answers to review are shown as text in a summary list ("Check your answers"). |
| Mobbin | Pi web (support form): the pre-filled email field is grey with pale text, so a value the person should check reads as disabled; Wealthfront iOS ("Linking an account"): earlier answers shown as plain text under each question, no box; Square web: fields that already hold values (City, State, Zip) look exactly like editable ones. |

Why: the brief's light read-only uses `bg-subtle`, the same fill as disabled, so in light the two states look alike (Carbon's warning), and in dark `bg-subtle` equals `bg-surface`, so the fill disappears anyway. Dropping the fill everywhere makes read-only consistent across themes, distinct from disabled (which keeps the grey fill), and needs no new dark token. The faint `border-default` edge (1.24:1 light, 1.27:1 dark) is acceptable because a read-only field's job is to be read: the value is 18.19:1 / 15.26:1, the label names it, it stays focusable. For review screens ("check your claim before sending"), use a summary list of label / value text, not read-only fields (GOV.UK); a SummaryList component is a gap for a later wave.

## Button sanity check (flags only; no user decision reopened)

Read: `specs/button.md`, `docs/_review/t6/DIFF.md`, `docs/registry/ui/button.tsx`. User decisions not reviewed: Tertiary vs Ghost, loading = spinner + label, disabled tinted per variant, sizes 36/40/48, radius 8, indigo primary.

| # | Where | Observation | Best practice | Flag |
|---|---|---|---|---|
| B1 | DIFF #9, `button.tsx` (native `disabled` → removed from the tab order) | Rule 6 says a disabled button must show why in text linked with `aria-describedby`; but a natively disabled button cannot be focused, so keyboard and screen-reader users never reach it and never hear the reason. | Primer forms: "Disabled buttons are discouraged" because they do not tell people what to do next; where a button must look unavailable, a focusable `aria-disabled="true"` button that ignores activation keeps the explanation reachable. | Consider `aria-disabled` (focusable, inert) for the "disabled with a reason" case; keep native `disabled` only where the button should vanish from the tab order. |
| B2 | DIFF "Variant mapping": Destructive is outlined red ("as in Figma (not a filled red button)") | In the confirm step of a destructive dialog the only strong action is outlined; next to the outline "Keep dependant" both buttons have the same weight. Not listed among the user's decisions. | Carbon danger, Atlassian danger, Polaris critical primary *(not re-fetched)* and GOV.UK warning button all fill the confirming destructive action red; an outlined / text red is used for the lower-emphasis entry point ("Delete" in a list). | Consider a filled destructive treatment for the dialog's confirming button (or document why outlined is enough). |
| B3 | Rule 4 / DESIGN size rule | `sm` (36) is allowed in toolbars; on touch screens 36 is above WCAG 2.5.8 (24) but under Apple's 44pt. | Apple HIG 44pt *(not re-fetched)*, Material 48dp touch target. | Note in the spec that `sm` is for pointer-first (desktop) layouts; mobile toolbars use `md`. No change to sizes. |

Nothing else deviates: one primary per view, verb + noun labels, sentence case, loading keeps focus with `aria-busy`, `type="button"` default, links via `asChild`, visible 2px focus ring, icon-only needs a name: all match Primer / GOV.UK / Carbon practice.

## Escalations (brand or business calls no benchmark can settle)

1. **Figma draft ownership (README Q2).** For code the question is closed: the DS follows these decisions, not Sandra's or Eric's draft. Which draft gets promoted to CHECK BOX & TOGGLES `20:22` and FORMS ✅ `20:44` in Figma is a team governance call.

Facts to confirm with engineering (not design questions): the one-time-code length per service (default 6 digits, OTP §5), and whether a searchable Combobox is scheduled for long lists (Select §5, SearchField §5).

## Mobbin calls made

77 calls in total, **0 Deep Search**, **0 account writes** (no collections, saves, comments or recorded research).

| Tool | Calls | Notes |
|---|---|---|
| `mobbin_search_screens` (standard) | 25 | 1 rejected by the tool (query and category filter in one call); 4 returned zero rows (`Toggle` element in Finance, iOS and web; `Text Area` element in Finance web; keyword "(optional)" with `Text Field`) |
| `mobbin_search_pattern_catalog` (local) | 1 | password reveal patterns; used only as a pointer |
| `mobbin_get_pattern_record` (local, text) | 1 | Venmo record; its image could not be opened (see below), so Venmo is **not** cited anywhere |
| `mobbin_get_screen_detail` | 50 | 49 images opened; 1 rejected because a `mobbin.com/screens/…` URL is not an accepted image host. Two opened images were not usable as evidence: Starling (an error page with no form controls) and PayPal "Direct Deposit form" (content blurred in the capture); neither is cited |
