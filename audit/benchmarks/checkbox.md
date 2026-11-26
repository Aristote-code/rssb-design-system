# Checkbox: UX benchmark

Wave C1. Brief: `audit/briefs/checkbox.md` (Sandra's set `306:75843`, Eric's docs `1428:14178`); shared rules `audit/briefs/README-forms.md` §8; cross-cutting X1–X12 and the four answers in [README-benchmarks-forms.md](README-benchmarks-forms.md).

Method: Mobbin standard search (element "Checkbox", Finance, iOS and web), every screen opened with `mobbin_get_screen_detail`; nothing saved to the account. DS pages read on 2026-11-25.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Wise, web (notification settings) | [screen](https://mobbin.com/screens/30512c0b-415e-44e7-b485-ffc02969560e) | A table of checkboxes (Push / Email per notification type); **checked = solid blue box with a white tick**, unchecked = white box with a thin grey edge (some unchecked edges are very faint); column headers carry their own checkbox; a "Save Changes" button below (checkboxes apply on save). |
| 2 | PayPal, web (invoices) | [screen](https://mobbin.com/screens/37ced69e-5532-4397-998c-9ef611bd4107) | Row checkboxes in a table; checked = **solid blue with white tick**, the selected row tinted; the header checkbox shows a **solid indeterminate bar**; "1 selected" plus bulk actions appear above the table. |
| 3 | Revolut, web (secure your account) | [screen](https://mobbin.com/screens/84d28ae7-c75a-4f39-879d-8c25af96abbe) | Device list: checked = **solid indigo with white tick** (a hue close to RSSB's indigo), unchecked = white with a light grey edge; each option has a title and a description line. |
| 4 | Square, web (KYC) | [screen](https://mobbin.com/screens/2d04b11c-f3d4-4937-a056-1e1898bec97d) | Single agreement checkbox, **solid black with white tick**, label "I have read and agree to the Square Checking Terms of Service" with an underlined link. |
| 5 | Zopa Bank, iOS (account opening) | [screen](https://mobbin.com/screens/048ba29d-87b0-4ba5-94d2-ec2154424eb9) | Declaration "I confirm that I've read and agree to these documents." with the unchecked box **inside one bordered card** with the label, directly above a disabled "Open an account now". |
| 6 | Coinbase, iOS (recipient details) | [screen](https://mobbin.com/screens/06fa1aaa-d21d-4c18-a1b7-a2ea2eb03ac6) | Unchecked "Sending to myself" checkbox above the form fields: square box with a mid-grey edge, label in the body size. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| GOV.UK Checkboxes | https://design-system.service.gov.uk/components/checkboxes/ | Checkboxes left of labels; fieldset + legend (a question); group hint under the legend ("Select all that apply"); error between legend/hint and options; exclusive "None" option last after "or"; conditional reveal only for questions (known 4.1.2 issue); small checkboxes only for filters and dense repeat-use screens; never pre-select. |
| Carbon Checkbox | https://carbondesignsystem.com/components/checkbox/usage/ | Unselected / selected / indeterminate; error, warning and read-only states; clicking the box or label toggles ("both regions interactive creates a more accessible click target"); vertical groups for easier reading. |
| GOV.UK Question pages | https://design-system.service.gov.uk/patterns/question-pages/ | "(optional)" goes on the legend for checkbox groups. |
| Material 3 Checkbox *(not re-fetched)* | https://m3.material.io/components/checkbox/specs | Selected: container filled primary, check on-primary; error colours; 40dp+ target around an 18dp box. |
| NN/g Toggle-switch guidelines | https://www.nngroup.com/articles/toggle-switch-guidelines/ | A checkbox applies after a submit; a setting that applies at once is a switch. |

## 2. Pattern comparison

| Choice | Wise | PayPal | Revolut | Square | Zopa | Coinbase | GOV.UK | Carbon | Material 3 | Figma |
|---|---|---|---|---|---|---|---|---|---|---|
| Checked look | solid blue + white tick | solid blue + white tick | solid indigo + white tick | solid black + white tick | – | – | white box, black edge, black tick | solid dark + white tick | solid primary + on-primary tick | **light primary-50 + indigo edge and tick** |
| Unchecked edge | light grey (faint) | mid grey | light grey | – | grey | mid grey | 2px black | dark | on-surface-variant | Neutrals300 1.52:1 |
| Indeterminate | – | solid bar | – | – | – | – | – | yes | yes | hidden property |
| Box size (approx.) | ~20 | ~24 | ~20 | ~20 | ~24 | ~24 | 40 | 16 | 18 | 16 / 20 |
| Box position | in table cell | row start | left of label | left | left, inside card | left | left | left | left | left |
| Row treatment (seen) / target (documented) | table cell | selected row tinted | option row with icon + description | box beside label | box + label in one bordered card | box beside label | label is the `<label>` | box + label clickable | box + label | – |
| Description line | – | – | yes | – | – | – | item hint | – | – | `Show Support Text` |
| Applies on | Save button | selection | Confirm | submit | button | submit | submit | submit | submit | – |

## 3. Recommendation

1. **Checked = solid indigo + white tick** (README Q2): every inspected product (6/6 that show a checked box) and Material, Carbon, Atlassian, Primer, Polaris use a filled box with a light mark; GOV.UK goes further toward contrast, not toward tint. Light: `bg-primary` box, `text-on-primary` tick (9.33:1), the box itself 9.33:1 against white. Dark: add a `border-primary` edge (primary-300, 7.33:1 on neutral-800) because primary-600 is only 1.72:1 on a dark card.
2. **Hit area = the whole row, at least 40 tall** (X12; Carbon, GOV.UK 40px boxes, Zopa's card). The box stays 16 / 20 (RSSB taste), the row grows.
3. **Group = fieldset + legend with the question**; group hint under the legend ("Select all that apply"); group error under the hint, above the options (GOV.UK; matches X2); "(required)"/"(optional)" on the legend only (GOV.UK, X3).
4. **Exclusive "None of these" option**: optional last option separated by the word "or", which clears the others (GOV.UK). Members facing "Which benefits do you want to claim?" need a valid "none" answer.
5. **Indeterminate** only for a "select all" over rows (PayPal); solid bar in `text-on-primary` on `bg-primary`.
6. **Never pre-checked** for questions or consent (GOV.UK); defaults are acceptable for preferences in a settings form with a Save button (Wise).
7. **Conditional reveal** only for a follow-up question, announced (GOV.UK known issue 4.1.2: set `aria-expanded` on the checkbox or announce the new field).
8. **Small size** only in dense desktop tables and filters (GOV.UK small checkboxes).

## 4. Figma vs best practice → decision

| UX choice (brief) | Figma origin | Best practice | Decision |
|---|---|---|---|
| Checked: `bg-primary-subtle` + `border-primary` edge + indigo tick | `306:75002` | solid fill + white tick (6/6 products; Material, Carbon, Atlassian, Primer) | **Change**: `bg-primary` + white tick; dark adds `border-primary` edge |
| Unchecked `bg-surface` + `border-strong` | Neutrals300 1.52:1 | 3:1 edge | **Keep** brief |
| Unchecked hover `bg-primary-subtle` + `border-primary` | `306:75074` | edge change only (Carbon: hover = pointer only) | **Change**: hover = `border-primary`, fill unchanged |
| Checked hover = checked | `306:74978` | – | **Change**: checked hover = `bg-primary-hover` (same as Button and Switch on-hover) |
| Focus outline around the box | `306:75026` tint ring | 2px ring | **Keep** brief |
| Radius `radius-sm` 4 at both sizes | sm 4, md 6 | – (visual) | **Keep** |
| Sizes 16 / 20, no `lg` | Eric 16/20/24 (scaled) | GOV.UK 40, Material 18; target matters more than box | **Keep** box sizes; row target ≥ 40 (X12) |
| Box-to-label `space-8` / `space-12`; box aligned to first line | `306:75098` | GOV.UK box left of label | **Keep** |
| Gaps between options `space-12` / `space-16` as margins | brief §4 | no dead zones between targets | **Change**: rhythm by row padding (row ≥ 40) |
| Disabled `bg-subtle` + `border-strong-disabled`, mark `text-neutral-disabled` | Neutrals100/200 1.13:1 | checked vs unchecked must stay perceivable | **Change** for checked: `bg-primary-disabled` + `text-on-primary-disabled` tick (3.53:1 light, 4.35:1 dark); unchecked disabled as brief |
| Error: `border-error` on the box, message at group level | none | GOV.UK group error above options | **Keep**, message placed above the options (X2) |
| Indeterminate added | `306:74839` hidden | PayPal, Carbon | **Keep** |
| Read-only not offered | – | Carbon has one; GOV.UK shows answers as text | **Keep** (show text) |
| Group legend `caption-medium` `text-secondary` | brief §4 | GOV.UK legend as question; may be the page heading | **Keep**, allow heading legend |
| Label `content-accent` (md) | 16/24 500 | – (visual) | **Keep** |
| "Never use a checkbox for an instant setting" | brief §7 | NN/g, Carbon toggle | **Keep** |
| Exclusive "None" option | none | GOV.UK | **Add** (`exclusive` on one Checkbox in a group) |

## 5. Open questions answered

1. **Checked look: Figma's light style or solid?** Solid indigo box with a white tick (README Q2). Evidence: Wise, PayPal, Revolut, Square (all solid + white tick); Material, Carbon, Atlassian, Primer, Polaris; GOV.UK's high-contrast black tick. Figma's tint changes the box area by 1.20:1 only. Dark theme adds the `border-primary` edge. Radio follows the same look (radio §3).

## 6. Token and spec implications

| Kind | Item | Change |
|---|---|---|
| Token usage (widen) | `bg-primary` | add "checked checkbox and radio fill; switch track when on" |
| Token usage (widen) | `bg-primary-hover` | add "checked checkbox / radio / on switch hover" (README Switch Q1) |
| Token usage (widen) | `text-on-primary` | add "checkbox tick, radio dot, switch thumb on a primary fill" |
| Token usage (widen) | `bg-primary-disabled`, `text-on-primary-disabled` | add "disabled checked checkbox / radio, disabled on switch" |
| Token usage (drop) | `bg-primary-subtle` | remove "checked checkbox or radio fill" from the planned widening |
| Token (keep proposals) | `selection-sm-size` 16, `selection-md-size` 20, `selection-mark-width` 2, `border-primary` | as README |
| Prop add | `Checkbox.exclusive` (in a group) | "None of these" behaviour |
| Prop keep | `size`, `checked` (incl. `"indeterminate"`), `label`, `description`, `error`, `required`, `disabled`; `CheckboxGroup.legend` etc. | |
| Spec rules | row target ≥ 40; legend carries "(required)"/"(optional)"; no pre-checked consent; conditional reveal for questions only | |
