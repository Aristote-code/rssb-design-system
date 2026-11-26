# OtpInput (one-time code): UX benchmark

Wave C1. Brief: `audit/briefs/otp-input.md` (Eric's single field `2220:1011` / `2220:999`, Sandra's 6 cells `443:22713`); shared rules `audit/briefs/README-forms.md`; cross-cutting decisions in [README-benchmarks-forms.md](README-benchmarks-forms.md).

Method: Mobbin standard search (iOS and web), every screen opened with `mobbin_get_screen_detail`; nothing saved to the account. DS pages read on 2026-11-25.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Klook, iOS (verification) | [screen](https://mobbin.com/screens/115632c3-9f91-4c7b-ad52-f2ec93ddf2a8) | "Enter the verification code sent to" + the address in bold + an underlined **"Change"** link; **six square cells**, the first one active (dark edge + caret), others light grey edge; "Resend in 57s" in grey on the left, "Get help" link on the right; numeric keypad. |
| 2 | WhatsApp, iOS (verify phone) | [screen](https://mobbin.com/screens/d2bbf77a-4049-495a-972e-3e2c8e8809bd) | "Enter the 6-digit code we sent by SMS to +1 (650) 213-7390."; six grey-filled cells split **3 – 3** with a dash; green link "Didn't receive a verification code?"; at the bottom "Please wait before trying again" with a progress bar. |
| 3 | Stripe, web (authenticator dialog) | [screen](https://mobbin.com/screens/dd93fcf5-b004-4c3a-bb36-0c6d80f3e8a2) | "Please enter your 6-digit authentication code…"; cells drawn as **two joined groups of three** ("417 – 69_"); large digits; "Back" and "Confirm" buttons (Confirm pale until complete). |
| 4 | Brick, iOS (error) | [screen](https://mobbin.com/screens/cd3239fd-a502-4e5e-aa98-3e42506886fa) | Six grey cells holding "761389", the last one active; **error under the cells in red**: "Hmmm, that code didn't work. Check the one we just sent to … and try again."; digits kept; "Resend code in 18s"; dark "Verify" button. |
| 5 | Grab, iOS (SMS code) | [screen](https://mobbin.com/screens/6f6a22ec-a77b-4340-bb18-54cf39ee734b) | **One plain field** with large placeholder digits "000000"; "Enter the 6-digit code sent to +1 6502137379 by SMS."; "Didn't receive it?" with "Get new code or send by WhatsApp in 00:29" greyed until the timer ends. |
| 6 | Cleo AI, iOS (email code, verifying) | [screen](https://mobbin.com/screens/f9946f85-21e9-4cae-8e06-3b545a36a717) | Six cells filled "061599" shown **greyed while verifying**; "Send to a different email" link above; "Resend code (16s)" with a lock icon; the button at the bottom shows a spinner + "Loading...". |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| GOV.UK Text input | https://design-system.service.gov.uk/components/text-input/ | `inputmode="numeric"` (not `type="number"`), `autocomplete` for WCAG 1.3.5, `spellcheck="false"`; visible label; hint above the field. |
| GOV.UK Error message / Validation | https://design-system.service.gov.uk/components/error-message/ , https://design-system.service.gov.uk/patterns/validation/ | Error after the label and hint; keep what the user typed; specific wording ("Enter…"); no "invalid". |
| GOV.UK Telephone numbers | https://design-system.service.gov.uk/patterns/telephone-numbers/ | Show the number the code went to as the person typed it; no reformatting. |
| web.dev SMS OTP form best practices | https://web.dev/articles/sms-otp-form | One `<input>` "works in all browsers"; `autocomplete="one-time-code"` lets "the keyboard … suggest the OTP" (Safari 12+, an enhancement); `inputmode="numeric"` for the number keyboard; `type="text"`, not `type="number"` (strips leading zeros like "012345"). |
| Material 3 Text fields *(not re-fetched)* | https://m3.material.io/components/text-fields/guidelines | Error below the field, digits kept. |

## 2. Pattern comparison

| Choice | Klook | WhatsApp | Stripe | Brick | Grab | Cleo | GOV.UK / web.dev | Brief |
|---|---|---|---|---|---|---|---|---|
| Look | 6 cells | 6 cells (3 – 3) | 6 cells (3 – 3, joined) | 6 cells | one field | 6 cells | one field | one input drawn as cells |
| Instruction position | above | above | above | heading above | above | above | hint above | helper above |
| Where it went | address + "Change" | number | "authenticator app" | address in error | number | address + "Send to a different email" | – | masked number |
| Active cell | dark edge + caret | – | – | dark edge + caret | – | – | – | `border-primary` + outline |
| Error | – | – | – | red text under cells, digits kept | – | – | above field, keep input | message below, digits kept |
| Verifying | – | – | Confirm button | Verify button | – | cells greyed + button spinner | button loading | button `loading`, cells read-only |
| Resend | "Resend in 57s" text | link + wait bar | – | "Resend code in 18s" | link greyed with timer "00:29" | "Resend code (16s)" + lock | – | timer text + tertiary Button |
| Alternative channel | "Get help" | – | – | – | WhatsApp | different email | – | USSD instruction |

## 3. Recommendation

The brief's model (one real input drawn as cells, `autocomplete="one-time-code"`, `inputMode="numeric"`, visible label, helper above, Verify button with `loading`, timer + "Send a new code") is the industry pattern and the accessible one. Refinements:

1. **Group 6-digit codes 3 + 3** with a `space-16` gap (WhatsApp, Stripe); the brief grouped only 8-character codes. Grouped digits are easier to compare with the SMS ("417 698"). No dash character (it would be read or copied).
2. **"Change number" link next to where the code went** (Klook "Change", Cleo "Send to a different email"): a person who mistyped their number is otherwise stuck. Product composition: a tertiary Button or link beside the helper.
3. **Auto-verify on the last digit, with the Verify button kept** (§5.2): Cleo shows the complete code greyed with its button already loading (verification under way without a further tap visible); Brick and Stripe show a Verify / Confirm button. SMS autofill fills all six at once, so waiting for a tap adds a step for nothing; the visible button covers manual entry, failures and screen-reader users who want to check first.
4. **Error under the label and helper, above the cells** (X2), digits kept so one wrong digit can be fixed (Brick keeps them). Wording names what to do (Brick: "Check the one we just sent… and try again"; brief: "The code is not correct. Check the SMS and try again").
5. **Resend: a visible countdown in words, then the action** (Klook, Brick, Grab, Cleo): "You can ask for a new code in 0:45" then a tertiary Button "Send a new code" (keep brief). Offer the USSD route in the helper where the service supports it (Grab offers WhatsApp as the second channel; RSSB members widely use USSD).
6. **Verifying**: cells read-only and drawn with `text-neutral-disabled` digits on `bg-subtle` while the request runs (Cleo shows this "busy" look); the Verify button shows `loading`. Brief said "no look change"; a visible busy look prevents people typing over the code.
7. **Size**: `lg` cells (48) by default on phones (brief), 6 × 48 + 4 × 8 + 16 = 336 with the 3 + 3 gap: fits a 360px phone with `space-12` margins; cells shrink evenly to 40 minimum below that (brief allowed 32; 40 keeps a usable target).

## 4. Figma vs best practice → decision

| UX choice (brief) | Figma origin | Best practice | Decision |
|---|---|---|---|
| One input drawn as cells | Eric (one field) + Sandra (cells) | web.dev one-time-code; Klook / Brick / Cleo look | **Keep** |
| Visible label "Verification code" | Eric hidden "OTP" `2220:1012` | GOV.UK visible label, plain words | **Keep** |
| Helper above the cells | brief §2 | all inspected products | **Keep** |
| 6 cells in one row, groups only for 8 | Sandra `443:22714` | 3 + 3 grouping (WhatsApp, Stripe) | **Change**: 3 + 3 for 6, 4 + 4 for 8 |
| Cell min width 32 when narrow | brief §4 | 40 min target | **Change**: 40 minimum |
| Auto-submit? (open) | – | auto-verify + button (Cleo; Brick / Stripe button) | **Change**: auto-verify on complete, button kept |
| Verifying: read-only, no look change | brief §5 | busy look (Cleo) | **Change**: cells `bg-subtle` + `text-neutral-disabled` while verifying |
| Error: all cells `border-error`, message below, digits kept | brief §5–6 | error above cells (X2), digits kept (Brick) | **Change** position only |
| Timer status at 1 min, 30 s, expiry | brief §7 | – | **Keep** |
| Resend = tertiary Button "Send a new code" + reason text | Sandra link "Didn't recieve code? Resend" | Klook / Brick / Grab / Cleo: countdown text then action | **Keep** brief |
| "Change number" | none | Klook, Cleo | **Add** (composition rule in the spec) |
| No masking | brief §3 | – | **Keep** |
| Cell 69×62, radius 16 | `443:22715` | – (visual) | **Keep** brief's 48 / 40, `radius-md` |
| Focus ring `#3725C7` 10% | `2220:1001` | 2px ring | **Keep** brief |

## 5. Open questions answered

1. **Code length?** Default `length={6}` numeric: every inspected product (Klook, WhatsApp, Stripe, Brick, Grab, Cleo) uses six digits, and the brief's Figma sources do too. The prop keeps 4 / 5 / 6 / 8 and `charset="alphanumeric"` for any service that differs. Which length each RSSB service actually sends is an engineering fact to confirm with the authentication service, not a design decision.
2. **Auto-verify on the last digit, or only on the Button?** Auto-verify when the last character arrives (typed or autofilled), and keep the visible Verify Button for manual entry and after an error. While verifying: Button `loading`, cells read-only and drawn busy. On failure: focus stays in the field, digits kept, error shown. Evidence: Cleo (complete code, button loading), Brick and Stripe (visible verify / confirm button); SMS autofill makes the extra tap pointless; Button rule 5 (loading, not disabled).

## 6. Token and spec implications

| Kind | Item | Change |
|---|---|---|
| Token (keep proposals) | `control-md-height` 40, `control-lg-height` 48 | cell squares; 40 is also the minimum when shrinking |
| Token use | `space-16` | gap between the two digit groups |
| Token use | `bg-subtle`, `text-neutral-disabled` | verifying (read-only busy) cells |
| Prop keep | `length` (default 6), `size` (default `lg`), `label`, `description`, `error`, `value`, `onValueChange`, `onComplete`, `charset`, `disabled`, `autoFocus` | |
| Prop add | `verifying?: boolean` | read-only busy cells while the product checks the code |
| Spec rules | auto-verify via `onComplete` + visible Verify Button; "Change number" link beside the helper; USSD route in the helper where supported | |
