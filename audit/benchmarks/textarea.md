# Textarea: UX benchmark

Wave C1. Brief: `audit/briefs/textarea.md` (canonical `374:4251`, `Type=Text area`); shared rules `audit/briefs/README-forms.md`; cross-cutting X1–X12 in [README-benchmarks-forms.md](README-benchmarks-forms.md).

Method: Mobbin standard search, every screen opened with `mobbin_get_screen_detail`; nothing saved to the account. DS pages read on 2026-11-25.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Pi, web (support request) | [screen](https://mobbin.com/screens/38fe50c9-92e8-4b33-aabc-01ec1deef24a) | Labels above ("Summary", "Details"); two outlined text areas; a **count under each, right-aligned** ("205/250" shown in red, "629/5000" in grey); the long text area scrolls inside; file attach below; Submit stays enabled. |
| 2 | DoorDash, iOS (report an issue) | [screen](https://mobbin.com/screens/79b0a81e-8b3e-4733-8b23-2cb817ae040a) | Bold label "Describe the issue" with **"Required" right-aligned on the label row** in grey; grey filled box with no edge; placeholder "Provide details"; disabled grey Submit. |
| 3 | Apple Maps, iOS (report image quality) | [screen](https://mobbin.com/screens/115a49af-2425-4ffc-b5de-02a4428a0834) | Label "Details" above with the **limit "1000" right-aligned on the label row**; dark filled rounded box; the placeholder is a sentence of instructions ("Please explain the image quality issue you'd like us to review"). |
| 4 | Wealthfront, iOS (help form) | [screen](https://mobbin.com/screens/c079c3b7-3055-45d1-89a8-e4151078b95b) | Label "Message us" above a white outlined, rounded text area; earlier answers above shown as plain text; full-width indigo "Send" pinned at the bottom. |
| 5 | Square, web (payment) | [screen](https://mobbin.com/screens/481c9ec3-7492-47b5-b73f-aa81a61be9b1) | Placeholder "Note" as the only label; outlined box with the browser **resize handle** visible at the bottom right. |
| 6 | stoic., iOS (profile bio) | [screen](https://mobbin.com/screens/c30066b0-ee50-40b5-bc21-704a90de78cf) | Full-screen editor with no box; counter at the bottom **in words** "10/400 characters". |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| GOV.UK Character count | https://design-system.service.gov.uk/components/character-count/ | Count sits **below** the textarea, "clearly separate from any hint text or error message above the textarea"; input is **not blocked** at the limit (people can paste, then trim); red border only once over the limit; screen readers hear the count when typing pauses, not per keystroke; optional threshold so the count only appears near the limit. |
| GOV.UK Textarea / Text input | https://design-system.service.gov.uk/components/text-input/ | Label above, hint between label and field; no placeholder as label or hint. |
| Carbon Text input (text area section) | https://carbondesignsystem.com/components/text-input/usage/ | Text area: variable height, 40px minimum, resize handle; counter shows entered / allowed; "should stop further input" at the limit. |
| Primer Forms | https://primer.style/product/ui-patterns/forms/ | Validation on submit by default; caption hidden when it repeats the error; `aria-describedby`. |
| NN/g Error messages | https://www.nngroup.com/articles/errors-forms-design-guidelines/ | Error next to the field, after the person has finished with it. |

## 2. Pattern comparison

| Choice | Pi | DoorDash | Apple Maps | Wealthfront | Square | stoic. | GOV.UK | Carbon | Brief |
|---|---|---|---|---|---|---|---|---|---|
| Label | above | above, bold | above | above | placeholder | screen title | above | above | above |
| Required mark | none | "Required" on label row | none | none | none | none | "(optional)" on optional | minority | "(required)" |
| Count position | below, right | – | label row, right | – | – | bottom, left | below | below | footer row with error |
| Count format | "205/250" | – | "1000" (limit only) | – | – | "10/400 characters" | "You have 20 characters remaining" style | entered / total | "120 of 500 characters" |
| Near / at the limit | count turns red near the limit | – | – | – | – | – | soft: allowed over, error | hard stop | hard (`maxLength`) |
| Box | white, outline | grey fill, no edge | dark fill | white, outline | white, outline | none | white, 2px edge | grey fill | white, outline |
| Resize / grow | scrolls inside | fixed | fixed | – | resize handle | full screen | grows / resizable | resize handle | `rows` + resize or `maxRows` |
| Placeholder | none | "Provide details" | instructions | none | as label | none | not used | – | not used |

## 3. Recommendation

1. **Same field rules as Input**: label above, hint above, error above the box (X2), both "(required)"/"(optional)" (X3), late validation (X4), box `border-strong` (X7). DoorDash's grey box with no edge fails 1.4.11; Pi, Wealthfront and Square keep an outline like RSSB.
2. **Soft character limit (change).** GOV.UK's tested character count does not block typing: a person who pastes a long reason keeps it all and trims, instead of losing the end silently (native `maxLength` truncates pasted text without telling anyone). Over the limit, the count turns `text-error`, the box gets `border-error`, and on submit the error reads "Reason for your claim must be 500 characters or less". Pi already turns its count red as the limit nears (205/250) while the text stays editable.
3. **Count below the box, in words**: "You have 120 characters remaining" / "You have 12 characters too many" (GOV.UK wording style, translated), `caption-medium`, `text-muted`, start-aligned under the box (stoic. uses words; Pi's bare "205/250" is harder to read aloud and to translate). Optional `countThreshold` (e.g. 75 %) hides the count until it matters; when hidden, the hint states the limit ("Up to 500 characters").
4. **Screen-reader announcement** of the count after typing pauses (GOV.UK), not at fixed thresholds only: a polite live region debounced ~1 s. The brief's "50 / 20 / 0 left" thresholds miss the over-limit case.
5. **Height**: `rows` default 4 (112px) and auto-grow up to `maxRows`; otherwise vertical resize. Keep brief. On mobile, prefer auto-grow (no resize handle on touch).
6. **Enter adds a line, never submits** (keep).

## 4. Figma vs best practice → decision

| UX choice (brief) | Figma origin | Best practice | Decision |
|---|---|---|---|
| Label above | `374:4436` | GOV.UK, Pi, Wealthfront | **Keep** |
| `*` in Error colour (hidden) + "(Required)" | `374:4440` | words, both marked (X3) | **Change**: "(required)"/"(optional)" |
| Helper under the box | `374:4443` | hint above (GOV.UK) | **Change**: hint above (X2) |
| Error in a footer row with the counter | brief §2 | error above, count below (GOV.UK: count "clearly separate" from error) | **Change**: error above the box, count alone below |
| Native `maxLength` (hard stop) | brief §3 | soft limit (GOV.UK); Carbon hard stop | **Change**: soft `characterLimit`; count turns `text-error`, box `border-error` when over |
| Count "120 of 500 characters" | brief §3 | "You have N characters remaining" | **Change** wording (translated, sentence) |
| Count announced at 50 / 20 / 0 left | brief §7 | announce when typing pauses (GOV.UK) | **Change**: debounced polite announcement |
| `rows` 4, `maxRows` auto-grow, vertical resize | brief §3–4 (Figma fixed 154) | Carbon resize; GOV.UK grows | **Keep** |
| Padding `space-8` / `space-12`, radius 8 | `374:4397` 10/14 | – (visual, 4px grid) | **Keep** |
| Border `border-strong` | Gray/300 1.47:1 | 1.4.11 | **Keep** brief |
| No `size` prop | brief §3 | – | **Keep** |
| Read-only `bg-subtle` | brief §6 | no fill (README Q4) | **Change** |
| No icons, prefixes or actions inside | brief §2 | – | **Keep** |

## 5. Open questions answered

The brief has no Textarea-specific open questions. Shared ones: required/optional → README Q1 (mark both, in words); draft ownership → README escalation 1.

## 6. Token and spec implications

| Kind | Item | Change |
|---|---|---|
| Prop remove | `maxLength` as the counting mechanism | native `maxLength` no longer used for counted fields |
| Prop add | `characterLimit: number` | soft limit; shows the count; over-limit error |
| Prop add | `countThreshold?: number` (0–1) | count appears only past this share of the limit |
| Prop remove | `showCount` | implied by `characterLimit` |
| Token | none new | count uses `caption-medium` + `text-muted` / `text-error`; over-limit box `border-error` |
| Content | translation keys | "You have {n} characters remaining", "You have {n} character(s) too many", "{label} must be {limit} characters or less" |
