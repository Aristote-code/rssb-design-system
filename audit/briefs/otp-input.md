# Brief: OtpInput (one-time code)

The field for a one-time code sent by SMS or obtained by dialling a USSD code: sign-in, confirming a phone number, approving a payment. Shared rules: [README-forms.md](README-forms.md).

## 1. Sources

| Node | What | Role |
|---|---|---|
| `2220:945` "Input" (DRAFT - ERIC): `State=OTP` `2220:1011` (helper "Dial *876*4044# and enter the OTP code received" `2220:1030`, single field placeholder "OTP code" `2220:1017`), `State=OTP Active` `2220:999` (value "123456" `2220:1004`, ring `2220:1001` 3px `#3725C7` 10%); also `State=Default` `2220:944` / `Active` `2220:943` (phone number) | A **single field** for the whole code, with the USSD instruction above it | **Wins for behaviour**: one real input |
| `443:22671` "OTP" screen (DRAFT - SANDRA): modal "Verify OTP"; description `443:22712` "Enter the code that was sent to your phone number +250 •••• ••• 350"; slots `443:22714` "Slots / OTP / Code / 6-Digits": six cells (`443:22715` … `443:22810`) 69x62, radius 16, Input field frames copied from `374:4362`; timer `443:22829` "Code will expire in 5 min and 0 sec"; resend link `443:22841` "Didn't recieve code? Resend"; Button Large `443:22840` | **Segmented** look (6 cells) | **Wins for the look** (one cell per digit), plus the timer and resend parts |

Decision: one real `<input>` (Eric) drawn as segmented cells (Sandra). One input keeps paste, SMS autofill (`autocomplete="one-time-code"`), password managers and screen readers working; six separate inputs break all four.

## 2. Anatomy

```
<label>Verification code</label>
<p helper>We sent a 6-digit code to +250 788 ••• 245</p>        or the USSD instruction
<div cells aria-hidden>[1][2][3][ ][ ][ ]</div>   drawn over / around one <input>
[danger] error
<p timer role=status>You can ask for a new code in 0:45</p>
<Button variant="tertiary">Send a new code</Button>
```

| Part | Code name |
|---|---|
| Label | `label` (required; visible) |
| Helper | `description` (placed **above** the cells: it tells the person where the code comes from before they look for it) |
| Real input | one `<input inputMode="numeric" autoComplete="one-time-code" maxLength={length} pattern="[0-9]*">`, transparent text, caret hidden, spans the cells |
| Cells | `length` decorative boxes showing each character; the active cell shows the focus look and a caret bar |
| Error | `error` |
| Timer / resend | not part of OtpInput: composed by the product with a status line and a `Button variant="tertiary"` (see §7) |

## 3. Props / variants

| Prop | Values | Default |
|---|---|---|
| `length` | `4 \| 5 \| 6 \| 8` | `6` |
| `size` | `"md" \| "lg"` | `"lg"` (codes are entered on phones; matches the Large primary Button in Sandra's modal) |
| `label` | `string` | required |
| `description` | `string` | – |
| `error` | `string` | – |
| `value`, `onValueChange` | `string` | – |
| `onComplete` | `(code) => void` | fires when `length` characters are entered |
| `charset` | `"numeric" \| "alphanumeric"` | `"numeric"` |
| `disabled` | `boolean` | `false` |
| `autoFocus` | `boolean` | `false` (set it only when the code screen opens on its own) |

No `sm`: a one-time code is never entered in a dense table. No masking: codes are short-lived and must be checked against the SMS.

## 4. Sizes

| | `md` | `lg` (default) |
|---|---|---|
| Cell | `control-md-height` 40 square (proposed token) | `control-lg-height` 48 square (proposed token) |
| Gap between cells | `space-8` | `space-8` |
| Group gap (8-character codes: 4 + 4) | `space-16` | `space-16` |
| Cell radius | `radius-md` | `radius-md` |
| Cell border | `border-width` | `border-width` |
| Digit type | `highlight-medium` 18/24 | `feature-bold` 24/32 |
| Label, helper, error | `caption-medium`; gaps `space-8` as README §4 | |
| Total width at 6 cells | 6 × 40 + 5 × 8 = 280 | 6 × 48 + 5 × 8 = 328: fits a 360px phone with `space-16` margins |

Cells keep their size; on a container narrower than the total they shrink evenly to no less than `space-32` (32). The cell row never wraps.

## 5. States

| State | Figma | Code |
|---|---|---|
| Empty | Eric `2220:1011`; Sandra cells `443:22715` | yes |
| Focus (active cell) | Eric `2220:999` ring | the cell that will take the next digit gets `border-primary` + focus outline |
| Filled | Eric `2220:999` "123456" | yes |
| Complete | none | `onComplete`; no colour change (success is shown by what happens next) |
| Error | none | all cells `border-error`, message below |
| Verifying | none | the product sets the verify Button `loading`; the cells become read-only (`readOnly`, no look change) |
| Disabled | none | yes (e.g. after too many attempts, with a message saying when to try again) |

## 6. Colour per state

Cells use the field colours (README §3):

| State | Cell fill | Cell border | Digit |
|---|---|---|---|
| Empty | `bg-surface` | `border-strong` | – |
| Hover | `bg-surface` | `border-primary` (proposed) | – |
| Active cell (focus) | `bg-surface` | `border-primary` + `border-focus` outline; caret bar `text-primary` | – |
| Filled | `bg-surface` | `border-strong` | `text-primary` |
| Error | `bg-surface` | `border-error` | `text-primary` |
| Disabled | `bg-subtle` | `border-strong-disabled` | `text-neutral-disabled` |
| Label / helper / error | `text-secondary` / `text-muted` / `text-error` | | |

Contrast as Input (README §3): all pass in both themes. Replaced Figma pairs: Sandra's cell border Neutrals200 1.24:1; Eric's empty field `#F5F5F5` with no border 1.09:1; Eric's ring `#3725C7` 10% (≈1.20:1 on white); Eric's label `#000000` (not a token; `text-secondary`).

The USSD code inside the helper (Eric shows "*876*4044#" in Primary) is plain text in `text-muted` set in `caption-bold`, or a `tel:` link in `text-link` on phones ("tel:*876*4044%23"), never colour alone.

## 7. Behaviour and accessibility

- Pattern: no APG pattern; a single native text input with a label (WCAG 1.3.5 identify input purpose: `autocomplete="one-time-code"`).
- Typing fills cells left to right; Backspace deletes the last character; Left/Right arrows are not needed (one input; caret stays at the end); paste of the whole code fills all cells; non-digits are dropped when `charset="numeric"`.
- The cells are `aria-hidden`; the input carries the value, so a screen reader reads "Verification code, edit text, 1 2 3".
- `aria-describedby`: error, helper.
- Do not auto-submit silently. On `onComplete` the product may start verification, but the screen keeps a visible "Verify" Button (Button rule 5: loading while it runs), and focus stays in the field on error with the cells cleared or kept (keep them, so the person can fix one digit).
- Timer: the visible countdown updates every second, but the `role="status"` region is updated only at 1 minute, 30 seconds and at expiry ("The code has expired. Send a new code."). Never `aria-live` per second.
- Resend: a `Button variant="tertiary"` "Send a new code". While the wait runs, keep it visible with the reason as text ("You can ask for a new code in 0:45") rather than an unexplained disabled button (Button rule 6); if it is disabled, link the reason with `aria-describedby`.
- Long translated helpers wrap; the cell row does not.

## 8. Content

- Label: "Verification code" (not "OTP": spell out terms, DESIGN.md writing rules).
- Helper says where the code is: "We sent a 6-digit code to +250 788 ••• 245" (mask the middle digits of the number); USSD: "Dial *876*4044# and enter the code you receive".
- Errors: "The code is not correct. Check the SMS and try again", "The code has expired. Send a new code", "Enter all 6 digits".
- Resend Button: "Send a new code". Timer: "You can ask for a new code in 0:45". Expiry: "The code expires in 4:59".

## 9. Figma differences

| # | What | Figma | Code | Reason |
|---|---|---|---|---|
| 1 | Input model | Eric: one field; Sandra: six frames copied from the Input field | one input drawn as cells | paste, autofill, screen readers |
| 2 | Cell size | 69x62, radius 16, padding 10/14 (`443:22715`) | 40 or 48 square, `radius-md` | size parity with Button; audit §8 #13 |
| 3 | Cell content | copied Input field with hidden avatar, card, dropdown, icons (`443:22716`…) | one character | construction |
| 4 | Eric's field | `#F5F5F5`, no border, radius 10, 14/18.23 text | field box tokens | 1.4.11; audit §8 #22, #24 |
| 5 | Focus | 3px `#3725C7` 10% ring | `border-primary` + outline on the active cell | README §7 |
| 6 | Label | "OTP" hidden (`2220:1012`) | visible "Verification code" | label required; plain words |
| 7 | Timer copy | "Code will expire in 5 min and 0 sec" with the time in Primary (`443:22829`) | "The code expires in 4:59", `text-muted`, status updates at thresholds | colour alone; screen reader noise |
| 8 | Resend | text link "Didn't recieve code? Resend" 13/24 (`443:22841`, typo, 13px no style) | tertiary Button "Send a new code" | Button rules (verb + noun); spelling; type scale |
| 9 | Error | none | added | audit §8 #20 |
| 10 | Dark | none | README §3 | D2 |

## 10. Open questions

1. **Code length.** Are RSSB codes always 6 digits (Sandra's "6-Digits" frame, Eric's "123456"), or do some services use 4 or 8 or letters?
2. **Auto-verify.** Verify as soon as the last digit is entered (with the Verify Button as a fallback), or only on the Button?

## 11. Renders

- Eric's phone + OTP fields: [shots/2220-945@2x.png](shots/2220-945@2x.png)
- Sandra's 6 cells and timer: [shots/443-22713@2x.png](shots/443-22713@2x.png)
