# OTP input: intentional differences from Figma (internal review)

Figma sources: Eric's single field `2220:945` (`State=OTP` `2220:1011`, `State=OTP Active` `2220:999`, helper `2220:1030`, ring `2220:1001`) and Sandra's OTP screen `443:22671` (cells `443:22714`, cell `443:22715`, timer `443:22829`, resend link `443:22841`). Renders: `audit/briefs/shots/2220-945@2x.png`, `audit/briefs/shots/443-22713@2x.png`. Comparison image: `figma-vs-code.png` (Figma @2x left; code @2x light, then dark, right). UX authority: `audit/benchmarks/DECISIONS-forms.md` (ids below), then `audit/benchmarks/otp-input.md`, then `audit/briefs/otp-input.md`.

| # | What | Figma | Code | Why (decision) |
|---|---|---|---|---|
| 1 | Input model | Eric: one plain field; Sandra: six frames copied from the Input field | one native input (type text, inputMode numeric, autoComplete one-time-code, pattern, maxLength = length) drawn as aria-hidden cells | D-O1; paste, SMS autofill, password managers, screen readers |
| 2 | Cell size | 69 x 62, radius 16, padding 10 / 14 (`443:22715`) | square 48 (lg, default) or 40 (md), the control heights; `radius-md`; shrink evenly to 40 (32 for 8 characters) in a narrow column, never wrap | D-O3, D-F9 size parity (tested beside a Button) |
| 3 | Grouping | six cells in one row, 16 apart | 6 = 3 + 3, 8 = 4 + 4; 8 between cells, 16 between groups; no dash | D-O2 |
| 4 | Cell edge | Neutrals200 (1.24:1) | `border-strong` 5.03:1; hover `border-primary` | D-F7, WCAG 1.4.11 |
| 5 | Eric's field fill | `#F5F5F5`, no edge (1.09:1) | `bg-surface` cells with an edge | D-F7 |
| 6 | Focus | Eric: 3px `#3725C7` 10% ring around the whole field (about 1.2:1) | the cell that takes the next digit: `border-primary` edge + 2px `border-focus` outline 2px away + a caret bar (`bg-current`, text-primary) | D-F7, DESIGN.md focus |
| 7 | Label | "OTP" hidden (`2220:1012`) | visible "Verification code" (`caption-medium` `text-secondary`), never "(required)" / "(optional)"; `hideLabel` only under a heading that names the code | D-O1, D-F3, writing rules |
| 8 | Helper | Eric above the field, USSD code in Primary; Sandra's description in the modal | `hint` above the cells, linked with aria-describedby; USSD code in `caption-bold`, never colour alone | D-O1, D-F2, brief §6 |
| 9 | Change number | none | `hintAction` slot: a link right after the hint, outside the described text | D-O6 |
| 10 | Error | none | `error` under the hint and above the cells (status-error icon, hidden "Error:", `text-error`), every cell `border-error`, digits kept; an error that arrives while the field has focus is announced | D-O4, D-F2, D-F5 |
| 11 | Verifying | none (brief: read-only, no look change) | `verifying`: cells `bg-subtle` + `text-neutral-disabled` digits, read-only, focus kept, "Checking the code" announced; product sets loading on the Verify Button | D-O4 |
| 12 | Auto-submit | open question | `onComplete` runs once when the last character arrives (typed, pasted, filled in); the Verify Button stays | D-O4 |
| 13 | Disabled | none | `bg-subtle`, `border-strong-disabled`, `text-neutral-disabled`, not focusable | D-F7 |
| 14 | Timer copy | "Code will expire in 5 min and 0 sec", time in Primary (`443:22829`), centred | `OtpResend`: "You can ask for a new code in 0:45", `caption-medium` `text-muted`, start-aligned; announced only at 1 minute, 30 seconds and the end | D-O6, brief §7 |
| 15 | Resend | text link "Didn't recieve code? Resend", 13px (`443:22841`) | tertiary Button "Send a new code" at the field's size, shown when the wait ends; after sending, the field is emptied and focused and "We sent you a new code" is announced | D-O6, Button rules |
| 16 | Select all | n/a | the whole code selected draws the filled cells `bg-primary-subtle` + `border-primary` (the input's own selection is transparent) | my call: the person needs to see that typing will replace the code |
| 17 | Lengths and characters | 6 digits only | `length` 4 / 5 / 6 / 8, `charset` numeric or alphanumeric | D-O5 |
| 18 | Sizes | one | `md` (40) and `lg` (48, default); no `sm` | brief §3, D-O3 |
| 19 | Dark theme | none | every state from semantic tokens | system |
| 20 | Words | English only | `OtpTextProvider` (countdown, resend, checking) and `FieldTextProvider` ("Error:"); long hints wrap, tested in French at 390 | DESIGN.md principle 4 |
