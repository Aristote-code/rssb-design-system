# Input: UX benchmark

Wave C1. Brief: `audit/briefs/input.md` (canonical Input `374:4251`); shared rules `audit/briefs/README-forms.md`; cross-cutting decisions X1–X12 and the four answers in [README-benchmarks-forms.md](README-benchmarks-forms.md).

Method: Mobbin standard search, every screen opened with `mobbin_get_screen_detail` before being described; nothing saved to the account. Design-system facts read from the linked pages on 2026-11-25.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Marcus by Goldman Sachs, iOS (add beneficiary) | [screen](https://mobbin.com/screens/85e71c1c-c8fc-4d1e-9e2f-80c57cbfefbb) | Labels above white outlined boxes; one sentence "All fields are required unless stated otherwise." at the top; a focused SSN field with a thicker blue border and an underlined text button **"Show"** inside the box; a select with a chevron in the same box style. |
| 2 | Square, web (open checking account) | [screen](https://mobbin.com/screens/2d04b11c-f3d4-4937-a056-1e1898bec97d) | Labels inside the box above the value; "Apt, Suite, etc. (Optional)" as the in-box text; SSN field in error: red border, **error under the field** with a red circle-alert icon ("We need a valid SSN or ITIN in order to verify your identity"), eye-slash icon inside the field; a red toast "We need you to complete all of the required fields before we can continue". |
| 3 | Monarch, web (onboarding) | [screen](https://mobbin.com/screens/79bbdd58-cb6e-4fe8-bdbe-cbc2a1a0b0cb) | Label above ("Full name"); empty field with red border; error **under** the field with a warning triangle: "This field is required" (the generic wording GOV.UK rejects); pale, disabled-looking Continue. |
| 4 | Wealthfront, iOS (create profile) | [screen](https://mobbin.com/screens/29c387f8-81c9-427b-85ea-0033b20182ba) | Placeholder used as the label ("Email address", "Create password"); eye-slash icon inside the password box; helper under it "Make it unique and at least 8 characters."; grey disabled "Agree and sign up". |
| 5 | Monzo, iOS (add account details) | [screen](https://mobbin.com/screens/bb2ca880-505c-4969-90d2-c9d968e0570e) | Filled white boxes on a tinted page, label as a small caption inside the box; the active "Sort code" field shows a grey **clear** disc and a bank logo inside; numeric keypad for a numeric field. |
| 6 | Quo, web (billing details) | [screen](https://mobbin.com/screens/cabe1a49-ba24-452b-908d-2351c723ee3f) | Labels above outlined boxes; the format in the label ("Expiration (MM/YY)"); no required / optional marks; first and last name side by side; Country select with placeholder "Select...". |
| 7 | Coinbase, iOS (recipient details) | [screen](https://mobbin.com/screens/06fa1aaa-d21d-4c18-a1b7-a2ea2eb03ac6) | Bold label above an outlined box; placeholder "Recipient's name" as an example; empty select with chevron; pale disabled Continue. |
| 8 | Airwallex, iOS (business details) | [screen](https://mobbin.com/screens/0b1319fe-9c20-4381-9f77-4ee65abb7726) | Labels above; a help link on the label row ("Unsure about your entity type?"); light grey filled fields with a faint edge. |
| 9 | Pi, web (support form) | [screen](https://mobbin.com/screens/38fe50c9-92e8-4b33-aabc-01ec1deef24a) | A pre-filled email field in grey with pale text: a value the person should check reads as disabled. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| GOV.UK Text input | https://design-system.service.gov.uk/components/text-input/ | Label visible and above; hint between label and input; fixed widths for known lengths (postcode, phone); prefixes/suffixes only for common symbols and "Do not rely on prefixes or suffixes alone, because screen readers will not read them out" (repeat the unit in the label); `inputmode="numeric"`, avoid `type="number"`; `autocomplete` for WCAG 1.3.5; `spellcheck="false"` for reference numbers, names, emails; no placeholder as label, hint or example. |
| GOV.UK Error message, Validation | https://design-system.service.gov.uk/components/error-message/ , https://design-system.service.gov.uk/patterns/validation/ | Error "after the question text and hint text"; red border; hidden "Error:" prefix; specific wording; keep what the user typed; error summary at the top with focus moved to it; "Do not validate when the user moves away from a field". |
| GOV.UK Password input | https://design-system.service.gov.uk/components/password-input/ | Visible "Show" button, `aria-label` "Show password"; spellcheck and autocapitalise off. |
| GOV.UK Telephone numbers | https://design-system.service.gov.uk/patterns/telephone-numbers/ | Accept any familiar format; hint "For international numbers include the country code"; no masking, no reformatting (+44 added by Notify confused users); `autocomplete="tel"`. |
| Carbon Text input | https://carbondesignsystem.com/components/text-input/usage/ | Helper below, replaced by error; password toggle inside the field at the far right; heights 24 / 32 / 40 (default) / 48; "(optional)" when most fields are required. |
| Carbon Read-only states | https://carbondesignsystem.com/patterns/read-only-states-pattern/ | Read-only: transparent background, changed border, enabled text colour at 4.5:1, focusable; never use disabled for content to be read. |
| Primer Forms | https://primer.style/product/ui-patterns/forms/ | Required fields visibly marked and set in code; validate on submit by default, inline after the value changed; "Placeholder text is never an acceptable substitute for a label"; disabled buttons discouraged. |
| NN/g Error messages in forms | https://www.nngroup.com/articles/errors-forms-design-guidelines/ | Error next to the field; wait until the user has finished with the field; icon with the message; summary not the only cue. |
| USWDS Text input / Form | https://designsystem.digital.gov/components/text-input/ , https://designsystem.digital.gov/components/form/ | Avoid placeholder; widths by expected length (5ex–50ex); validation styling only after interaction; required marked and optional marked "(optional)". |
| Baymard | https://baymard.com/blog/required-optional-form-fields | Mark both required and optional (32 % validation errors when only optional fields marked). |

## 2. Pattern comparison

| Choice | Marcus | Square | Monarch | Wealthfront | Monzo | Quo | Coinbase | GOV.UK | Carbon | Material 3 | Figma (brief) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Label placement | above | inside box | above | placeholder | inside (caption) | above | above | above | above | inside (floating) | above |
| Required / optional | sentence at top | "(Optional)" | none (all req.) | none | none | none | none | "(optional)" only | mark minority | asterisk *(n.r.)* | "(Required)" + red dot |
| Hint placement | – | – | – | below | – | in label | – | **above field** | below | below | below |
| Error placement | – | **below** + icon | **below** + icon | – | – | – | – | **above field** | below + icon | below | below (Figma: helper only) |
| Error wording | – | specific | generic | – | – | – | – | specific, no "invalid" | specific | – | "Destructive" state |
| Validation timing | – | submit (toast) | blur/submit | – | – | – | – | submit only | real-time or submit | – | brief: submit + blur |
| Box | white, outline | white, outline | white, outline | white, outline | white fill, no edge | white, outline | white, outline | white, 2px black | grey fill, bottom line | filled or outlined | white, Neutrals200 1.24:1 |
| In-field action | text "Show" | eye icon | – | eye icon | clear disc | card logo | – | "Show" button | eye icon | trailing icon | none (brief: 24px ghost btn) |
| Height (approx.) | ~54pt | ~80px (2-line box) | ~60px | ~56pt | ~60pt | ~56px | ~56pt | 40px | 32 / 40 / 48 | 56dp | 44 |
| Disabled CTA until valid | – | no | yes | yes | yes | – | yes | no | – | – | – |
| Numeric keypad | – | – | – | – | yes | – | – | `inputmode` | – | – | brief: `inputMode` |

`(n.r.)` = not re-fetched.

## 3. Recommendation

The brief's Input is close to best practice: a native input, a visible label above, an outlined 1px box with 1.4.11-passing edge, an icon + words error, `inputMode` instead of `type="number"`, placeholder only as an example. Changes come from the shared decisions and from GOV.UK's phone and prefix research:

1. **Order label → hint → error → box** (X2). The keyboard and autofill bar cover what is under a focused field on a phone; GOV.UK places hint and error above for the same reading order. Brief had both below.
2. **Mark both required and optional in words** (X3, Baymard, USWDS). Brief marked only "(required)".
3. **Late inline validation** (X4): format checks on blur only for fields with a value; empty required fields only on submit; errors clear as soon as the value is valid.
4. **Password reveal is the field's own text button "Show" / "Hide"** (README Q3), hit area as tall as the box; no `aria-pressed` together with a changing label. No generic `trailingAction` slot; no `xs` Button.
5. **Phone numbers: no fixed "+250" prefix.** GOV.UK: let people type the format they know, ask for the country code in the hint for international numbers, never mask or reformat. A fixed "+250" stops diaspora members and makes people who type "0788…" produce "+2500788…". Use `type="tel"`, `autocomplete="tel"`, hint "For a number outside Rwanda, start with + and the country code"; the service normalises.
6. **Units: repeat them in the label.** `trailingText="RWF"` stays as a visual cue, but GOV.UK found screen readers do not read prefixes / suffixes, so the label says "Contribution amount in RWF" and the suffix is `aria-hidden` (simpler than the brief's hidden `aria-describedby` span).
7. **Read-only: no fill, `border-default`, `text-primary`** (README Q4). Light no longer uses `bg-subtle` (that is disabled's fill).
8. **Width by expected length.** Full width is the default; known-length fields (national ID 16, member ID 8, phone, amount) may take a narrower width class from the layout so the box hints at the answer (GOV.UK fixed widths, USWDS ex-widths). This is a layout `className` (width only), already allowed.
9. **Mobile forms use `lg`** (X8).
10. **`spellcheck={false}` and `autoCapitalize="off"`** on IDs, emails, names and passwords (GOV.UK), set by the product or by `type` defaults.

## 4. Figma vs best practice → decision

| UX choice (brief) | Figma origin | Best practice | Decision |
|---|---|---|---|
| Label above, visible | `374:4358` | GOV.UK, Primer, USWDS; Marcus, Quo, Coinbase | **Keep** |
| Label colour `text-secondary`, `caption-medium` | Neutrals500 | – (visual) | **Keep** (RSSB taste; passes 8.43:1) |
| "(Required)" + red 34px "." | `374:4360`, `374:4361` | Mark both, words, no symbol (Baymard, USWDS, GOV.UK no asterisk) | **Change**: "(required)" or "(optional)" on every labelled field, `text-muted`; red dot gone |
| Helper under the field | `374:4388` (12/20) | GOV.UK hint above; Material/Carbon below | **Change**: hint above the box (X2) |
| Error under the field | Destructive `374:4330` | GOV.UK above; NN/g "next to"; Square/Monarch below | **Change**: error above the box, under the hint (X2) |
| Error = border + icon + text | `374:4337`, `374:4355` | GOV.UK, NN/g, Carbon, Square | **Keep**, add hidden "Error:" prefix (X5) |
| Validate on submit + on blur once left | brief §6 | X4 (late inline, empty only on submit) | **Change** (refined) |
| Field box: white, 1px edge, radius 8 | `374:4362` (edge 1.24:1) | 1.4.11 edge; Marcus, Quo, Coinbase | **Keep** brief (`border-strong`) |
| Hover `border-primary` | `374:4284` | Polaris/Material darken outline *(n.r.)* | **Keep** (Figma; focus still differs by the 2px ring) |
| Focus: border + 2px outline | `374:4310` 3px tint ring | visible 2px ring (DESIGN.md) | **Keep** brief |
| Sizes 36 / 40 / 48 | 44 only | Carbon 32/40/48; mobile apps 48–60 | **Keep**; mobile forms use `lg` (X8) |
| `leadingText="+250"` phone prefix | Eric `2220:911` | GOV.UK telephone pattern: free format, no fixed prefix | **Change**: no fixed country code; `type="tel"`, hint for international numbers |
| `leadingText` / `trailingText` read via hidden span | brief §7 | GOV.UK: repeat the unit in the label | **Change**: unit in the label; affix `aria-hidden` |
| `trailingAction: ReactNode` (ghost iconOnly Button 24×24) | brief §2, §4 | Internal action (Carbon, Material, all Mobbin examples) | **Change**: no slot; built-in password "Show"/"Hide" only; hit area = box height |
| Password `aria-label` change **and** `aria-pressed` | brief §7 | one or the other (APG button) | **Change**: changing label only + polite status |
| Validated green tick dropped | Figma `Validated` | no decoration for valid values | **Keep** (dropped) |
| Read-only `bg-subtle` + `border-default` | none (added) | Carbon: no fill, distinct border, 4.5:1 text | **Change**: no fill (README Q4) |
| Disabled `bg-subtle` + `text-neutral-disabled` | `374:4252` | Carbon: disabled for unavailable only | **Keep** |
| Placeholder only as example | brief §11 | GOV.UK prefers none; Primer, USWDS avoid | **Keep**, with "prefer the hint over a placeholder" |
| Loading spinner in field: not in v1 | brief §5 | – | **Keep** |
| Fixed width 320 | Figma | full width + width by expected length | **Keep** full width, allow width classes |

## 5. Open questions answered

1. **Small icon-only Button for field actions?** No `xs` Button. The field owns its action, with a hit area as tall as the box (34 / 38 / 46 inside the border) and the icon at `icon-16` / `icon-20`. Password uses the words "Show" / "Hide". Evidence: Carbon (toggle inside the field), Material 48dp trailing target *(n.r.)*, GOV.UK visible "Show", Marcus / Square / Wealthfront / Monzo all inside. [README Q3]
2. **Read-only in dark?** No new token. Read-only has no fill in either theme (Carbon "Fields become transparent"), `border-default` edge, `text-primary` value, focusable; disabled keeps `bg-subtle`. Review screens use a summary list, not read-only fields (GOV.UK). [README Q4]
3. **Country-code picker?** Not for v1, and no fixed "+250" either: one `type="tel"` field that accepts "0788 123 456", "+250 788 123 456" and foreign numbers with their country code, hint "For a number outside Rwanda, start with + and the country code", validated with libphonenumber on the service (GOV.UK telephone-numbers pattern). This serves diaspora members without a picker; a picker can be added later if research shows people fail with the hint.

## 6. Token and spec implications

| Kind | Item | Change |
|---|---|---|
| Token (keep proposal) | `control-sm/md/lg-height` 36 / 40 / 48 | as README §1 |
| Token (keep proposal) | `border-primary` | hover / focus edge |
| Token usage | `bg-subtle` | remove "read-only fields" from the planned widening; disabled only |
| Token usage | `border-default` | add "edge of a read-only field" |
| Token | none new | the field action uses `control-*-height` minus `border-width` ×2 for its square; no `button-xs-*` |
| Prop remove | `trailingAction` | replaced by the built-in password toggle |
| Prop add | `hideNecessity` (boolean, default false) | hides "(required)"/"(optional)" on sign-in forms only |
| Prop behaviour | `required` | false now renders "(optional)" |
| Prop behaviour | `type="password"` | renders the "Show"/"Hide" text button (translated `showPasswordLabel` / `hidePasswordLabel` strings) |
| Prop behaviour | `leadingText` / `trailingText` | `aria-hidden`; label must include the unit |
| Content | Phone example in brief §8 | label "Phone number", `type="tel"`, `autoComplete="tel"`, no `leadingText`, hint as §5.3 |
| Content | translation keys | "(required)", "(optional)", "Error:" (visually hidden), "Show", "Hide", "Your password is shown/hidden" |
