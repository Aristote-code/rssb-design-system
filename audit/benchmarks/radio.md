# Radio group: UX benchmark

Wave C1. Brief: `audit/briefs/radio.md` (Sandra's `306:75843` `Type=Radio`, Eric's docs `1454:26904`); shared rules `audit/briefs/README-forms.md` §8; cross-cutting X1–X12 and the four answers in [README-benchmarks-forms.md](README-benchmarks-forms.md).

Method: Mobbin standard search (element "Radio Button", Finance, iOS and web), every screen opened with `mobbin_get_screen_detail`; nothing saved to the account. DS pages read on 2026-11-25.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Airwallex, iOS (business details) | [screen](https://mobbin.com/screens/0b1319fe-9c20-4381-9f77-4ee65abb7726) | Question "Is your business registered?" as a bold legend, a helper line under it, then **Yes / No stacked vertically**, radios left of labels; selected = **indigo ring + indigo dot** on white, unselected = grey ring. |
| 2 | Airwallex, web (monthly turnover) | [screen](https://mobbin.com/screens/13446fee-f9f0-4698-b14c-0565d622b064) | Seven ranges as **full-width bordered rows**, radio at the start; the selected row gets an indigo border and indigo label; "Back" and "Save & Next" below. |
| 3 | Wise, web (how would you like to pay?) | [screen](https://mobbin.com/screens/2fe3f928-b167-4652-96f9-d9df76fa4442) | Grouped options with headings and fee notes; each option has an icon disc, a title and a **description line**, radio at the **end**; selected = dark ring + dark dot. |
| 4 | Oportun, iOS (goal frequency sheet) | [screen](https://mobbin.com/screens/0358239f-9f3b-4981-836b-253ec83787a8) | A select-like trigger opens a bottom sheet of five options as full-width rows separated by dividers, radio at the **end**; selected = black ring + green dot; "Save frequency" button. |
| 5 | Coinbase, web (knowledge check, dark) | [screen](https://mobbin.com/screens/0a371630-c3d4-4522-a3ec-073ec5b0f0e5) | Four True / False questions, options stacked vertically, radio at the start; selected = **blue ring + blue dot**, unselected label in a dimmer grey; every question shows "True" selected in the capture. |
| 6 | Monzo, iOS (select transaction) | [screen](https://mobbin.com/screens/252ea344-e756-422e-8607-6cd93c43084c) | List of transactions grouped by day, radio at the **end** of each row; selected = blue ring, light-blue fill and blue dot; "Continue" at the bottom. |
| 7 | Monarch, web (about you) | [screen](https://mobbin.com/screens/79bbdd58-cb6e-4fe8-bdbe-cbc2a1a0b0cb) | Three Yes / No questions answered with **pairs of large buttons** side by side instead of radios (shown for contrast). |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| GOV.UK Radios | https://design-system.service.gov.uk/components/radios/ | Radios left of labels (screen magnifiers); fieldset + legend; inline (horizontal) only for **two short options**, stacked on small screens; no pre-selection ("users may miss the question or submit the wrong answer"); "or" divider for a different option; conditional reveal for simple questions only; error above the options, wording "Select yes if…"; alphabetical by default, most-common-first "with extreme caution". |
| Carbon Select | https://carbondesignsystem.com/components/select/usage/ | Fewer than three options: use radios, not a select. |
| Carbon Checkbox (group layout) | https://carbondesignsystem.com/components/checkbox/usage/ | "When possible, arrange the checkbox and radio button groups vertically for easier reading." |
| WAI-ARIA APG Radio Group *(not re-fetched)* | https://www.w3.org/WAI/ARIA/apg/patterns/radio/ | One tab stop; arrows move and select; Space selects the focused radio if none is. |
| Material 3 Radio *(not re-fetched)* | https://m3.material.io/components/radio-button/specs | Selected: primary ring + primary dot; 40dp+ target. |

## 2. Pattern comparison

| Choice | Airwallex iOS | Airwallex web | Wise | Oportun | Coinbase | Monzo | GOV.UK | Material 3 | Figma |
|---|---|---|---|---|---|---|---|---|---|
| Selected look | indigo ring + dot, white centre | indigo ring + dot | dark ring + dot | black ring + green dot | blue ring + dot | ring + tint + dot | black ring + black dot | primary ring + dot | primary-50 fill + indigo edge + dot |
| Radio side | start | start | **end** | **end** | start | **end** | start | start | start |
| Option row | label only | bordered full-width row | icon + title + description | full-width row + divider | label only | list row | label (+ hint) | label | label + support text |
| Yes / No layout | vertical | – | – | – | vertical | – | inline allowed for two | – | – |
| Description | – | – | yes | – | – | amount | item hint | – | `Show Support Text` |
| Selected in the capture (cannot tell if preset) | "No" | first range | first method | "Every month" | all "True" | one row | never preselect | – | – |
| Long lists | – | 7 options | 5 in groups | 5 in a sheet | – | ~8 | radios up to a point; select last resort | – | – |

## 3. Recommendation

1. **Selected = solid indigo circle with a white centre dot** (README Q2), matching the checkbox. Ring + dot (Airwallex, Coinbase, Material, GOV.UK) is equally standard; RSSB picks the filled version so checkbox, radio and switch share one "on" look and one set of dark and disabled tokens. Light: `bg-primary` circle (9.33:1 on white) + `text-on-primary` dot; dark: plus `border-primary` edge (7.33:1).
2. **Radio at the start of the label in forms** (GOV.UK: easier to find for screen-magnifier users; Airwallex, Coinbase). Radio at the **end** only inside list rows that already carry an icon and amounts (Wise, Monzo, Oportun) — that is a selectable list / card pattern, a later component; RadioGroup v1 places the radio at the start.
3. **Vertical by default; horizontal only for exactly two short options** (GOV.UK inline radios; Carbon "vertically for easier reading"). The brief allowed two or three.
4. **No pre-selection** for questions (GOV.UK). If Coinbase's quiz arrives with "True" already chosen (the capture cannot tell), that is what not to do. Include "I do not know" where it is a valid answer.
5. **Whole row is the target, rows ≥ 40** (X12); Airwallex web's full-width bordered rows show how large the target can be.
6. **Legend = the question**, hint under it, error under the hint and above the options (GOV.UK, X2); error wording "Select yes if you have dependants" (GOV.UK pattern, already in the brief).
7. **Seven or fewer options** in radios; long neutral lists go to Select (select §3). Yes / No as big buttons (Monarch) is not used: buttons submit or act, radios answer.

## 4. Figma vs best practice → decision

| UX choice (brief) | Figma origin | Best practice | Decision |
|---|---|---|---|
| Checked: `bg-primary-subtle` + `border-primary` edge + indigo dot | `306:75020` | filled or ring + dot on white; never a tint as the only area change | **Change**: `bg-primary` circle + white dot; dark adds `border-primary` edge |
| Dot 6 (sm) / 10 (md) | Figma 6 / 8 | – (visual) | **Keep** brief's token-derived dot |
| Unchecked hover `bg-primary-subtle` + `border-primary` | Eric `1454:27188` | edge change only | **Change**: hover = `border-primary` only |
| Horizontal for two or three short options | brief §3 | GOV.UK: two short options only | **Change**: horizontal only for two |
| No preselection | brief §7 | GOV.UK | **Keep** |
| One tab stop, arrows select (APG) | brief §7 | APG | **Keep** |
| Error at group level, `border-error` on circles | none | GOV.UK error above options | **Keep**, message above options (X2) |
| Spacing between options `space-12` / `space-16` (margins) | brief §4 | no dead zones | **Change**: row ≥ 40, rhythm by padding |
| Radio at the start | `306:75104` | GOV.UK | **Keep** |
| Conditional reveal of one follow-up field | brief §7 | GOV.UK (simple questions only; announce) | **Keep** |
| Disabled checked dot `text-neutral-disabled` on `bg-subtle` | brief §6 | same family as checkbox | **Change**: `bg-primary-disabled` + `text-on-primary-disabled` dot |
| Own component, not a `Type` of the Checkbox set | Figma | – | **Keep** |
| More than ~7 options → Select | brief §7 | Carbon / GOV.UK | **Keep** |

## 5. Open questions answered

No radio-specific questions. The shared checked-look question is answered as README Q2: solid indigo circle with a white dot, same family as the checkbox.

## 6. Token and spec implications

| Kind | Item | Change |
|---|---|---|
| Token usage | `bg-primary`, `bg-primary-hover`, `text-on-primary`, `bg-primary-disabled`, `text-on-primary-disabled`, `border-primary` | as checkbox §6 |
| Token (keep proposals) | `selection-sm-size`, `selection-md-size` | |
| Prop change | `RadioGroup.orientation="horizontal"` | documented for two short options only; wraps to vertical below `breakpoint-sm` |
| Spec rules | no preselection for questions; "I do not know" where valid; legend carries the marker; radio at the start | |
| Gap (later wave) | selectable list / card with the radio at the end (Wise, Monzo, Airwallex web rows) | not in C1 |
