# Input and Field: intentional differences from Figma (internal review)

Figma sources: INPUT ✅ `374:4251` (Default `374:4356`, Hover `374:4277`, Focused `374:4303`, Destructive `374:4330`, Disabled `374:4252`), Eric's phone draft `2220:945`, Sandra's draft `305:69979` (copy only). Comparison image: `figma-vs-code.png` (Figma @2x left; code @2x light and dark right, same grid order). UX authority: `audit/benchmarks/DECISIONS-forms.md` (ids below), then `audit/benchmarks/input.md`, then `audit/briefs/input.md`.

| # | What | Figma | Code | Why (decision) |
|---|---|---|---|---|
| 1 | Height | 44 (Medium only); Sandra 56 | sm 36 / md 40 / lg 48 from `control-*-height`, equal to Button per size (tested in one row) | D-F9, size parity (DESIGN.md) |
| 2 | Radius | 6 on Default, 8 on other states | `radius-md` 8 in every state | D-F7 |
| 3 | Padding | 10 / 14 | 0 / 12 (space-12 minus the 1px border); action end flush | D-F7, 4px grid, fixed height |
| 4 | Edge | Neutrals200 `#E4E7EC` (1.24:1) | `border-strong` (5.03 light / 4.81 dark on raised) | D-F7, WCAG 1.4.11 |
| 5 | Hover | Primary border | `border-primary` (same value, role token); none on read-only, disabled, error | D-F7 |
| 6 | Focus | Primary border + 3px `#D7D3F4` 67% ring (≤1.45:1) | `border-primary` edge + 2px `border-focus` outline 2px away, drawn by a focus layer that follows the input (peer), so focus on the Show / Hide action rings only the action square | D-F7, DESIGN.md focus |
| 7 | Error | Error200 edge (2.01:1), named "Destructive", no message in the set | `border-error` (also on hover and focus) + message above the box: status-error icon (aria-hidden) + hidden translated "Error:" + `text-error`; `aria-invalid` | D-F5 |
| 8 | Hint and error position | under the field | label → hint (4) → error (4) → box (8); aria-describedby = error id then hint id | D-F2, D-I1 |
| 9 | Required marker | "(Required)" + 34px red "." | "(required)" or "(optional)" in words, `text-muted`, a word space after the label; "(required)" aria-hidden (required/aria-required announce it), "(optional)" read; `hideNecessity` for sign-in only | D-F3 |
| 10 | Necessity on read-only and grouped fields | n/a | read-only fields show no word (not an answer); inputs inside a Fieldset show none (the legend carries it) | D-F3 (groups); read-only is my call, see report |
| 11 | Value colour | Neutrals500 (looks like a placeholder) | `text-primary`; placeholder `text-muted` | brief §11, contrast |
| 12 | Label colour and type | Neutrals500, unstyled | `text-secondary`, `caption-medium` 14/20 | DESIGN.md role tables |
| 13 | Hint type | 12/20 400 | `caption-medium` 14/20 `text-muted` | no 12px style |
| 14 | Disabled | Neutrals100 fill, Neutrals200 edge, Neutrals500 text | `bg-subtle`, `border-strong-disabled`, `text-neutral-disabled` (≥3:1 both themes), not-allowed cursor; label keeps `text-secondary` | D-F7 |
| 15 | Read-only | not in Figma | no fill (transparent), `border-default`, `text-primary`, focusable with ring, no hover | D-F8 |
| 16 | Phone prefix | fixed "+250 \|" (Eric) | no fixed country code; `type` tel + `autoComplete` tel; hint for numbers abroad; dev warning on a "+" leadingText with type tel | D-I3 |
| 17 | Affix ("RWF") | 12/14, `#8A8FB8` (3.13:1), 5px above centre | value type, `text-muted`, centred, never wraps, `aria-hidden`; unit stated in the label (dev warning if not) | D-I4 |
| 18 | In-field action | none (Eric: clear disc); brief: `trailingAction` slot | only the built-in password Show / Hide, in words, `text-link`, hit area = box inner height (34/38/46), bg-muted radius-sm square inset 4 on hover; accessible name "Show password"/"Hide password", no aria-pressed, polite status; pointer press keeps the caret | D-F10, D-I2, D-I5 |
| 19 | Trailing icon | hidden icons stacked at x 14 | no `trailingIcon` prop (brief had one): a decorative icon at the end reads as a button and competes with the action | D-I5 spirit; see report |
| 20 | Input types | any | `type` limited to text, email, tel, password, url (lint-checked); number disallowed, IDs and amounts use inputMode numeric | D-I7 |
| 21 | Spell check / capitals | n/a | off by default for password and email | D-I2, benchmark §3.10 |
| 22 | Shadow | Shadow/xs | none | D-F7 |
| 23 | Width | fixed 320 | full width; narrow through layout className / grid | D-I6 |
| 24 | Inline dropdown, avatar, card, badge, validated tick | nested in every variant | not part of Input | brief §2, D-I7 (no valid tick) |
| 25 | Dark theme | none | every state from semantic tokens (dark values are proposals in tokens) | system |
| 26 | Hint / label wrapping | fixed frames | labels, hints and errors wrap (tested with a long French label at 390) | DESIGN.md principle 4 |
| 27 | Fieldset | none in Figma | native fieldset + legend with the same label style; hint/error under the legend, aria-describedby error then hint; children inherit invalid/disabled | D-C4, D-F2, D-F3 |
