# OTP input: rules for agents

The field for a one-time code sent by SMS or got by dialling a USSD code: signing in, confirming a payment, confirming a new phone number, resetting a password, an employer administrator's two-step check. One real input drawn as one cell per character. Facts (props, values, tokens) are in [otp-input.spec.json](otp-input.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/otp-input.tsx` to `components/ui/otp-input.tsx` unchanged, beside `field.tsx`, `button.tsx`, `icon.tsx` and `icon-data.ts`, then:

```tsx
"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { OtpInput, OtpResend } from "@/components/ui/otp-input";

export function SignInCode({ check, resend }: { check: (code: string) => Promise<boolean>; resend: () => Promise<void> }) {
  const field = React.useRef<HTMLInputElement>(null);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [verifying, setVerifying] = React.useState(false);

  async function verify(value: string) {
    if (verifying) return;
    if (value.length < 6) {
      setError("Enter all 6 digits of the code");
      field.current?.focus();
      return;
    }
    setVerifying(true);
    const ok = await check(value);
    setVerifying(false);
    if (!ok) {
      setError("The code is not correct. Check the SMS and try again");
      field.current?.focus();
    }
  }

  return (
    <form
      noValidate
      className="grid gap-24"
      onSubmit={(event) => {
        event.preventDefault();
        verify(code);
      }}
    >
      <OtpInput
        ref={field}
        label="Verification code"
        hint="Enter the 6-digit code we sent to the number ending 4512"
        name="code"
        value={code}
        onValueChange={(value) => {
          setCode(value);
          setError(undefined);
        }}
        onComplete={verify}
        verifying={verifying}
        error={error}
        resend={<OtpResend wait={45} onResend={resend} />}
      />
      <div className="flex">
        <Button type="submit" size="lg" loading={verifying}>
          Verify code
        </Button>
      </div>
    </form>
  );
}
```

## Rules

1. **Use OtpInput for every one-time code.** Never a row of separate inputs (it breaks paste, SMS autofill, password managers and screen readers), never a number field (type number drops a leading 0). The phone number the code goes to is an Input of type tel.
2. **Label what the code is, in words:** "Verification code", "Payment code", "Recovery code". Never "OTP". The label never shows "(Optional)". `hideLabel` only when a heading right above already says what the code is; the hint stays visible.
3. **The hint, under the cells, says where the code went, with its length:** "Enter the 6-digit code we sent to the number ending 4512". Show only the last 4 digits of a number on the account; show a number the person just typed as they typed it. Where the service supports it, give the USSD route in the hint, the code to dial in `text-caption-bold`.
4. **Give a way out beside the hint** (it stays beside the error while one shows) when the code may have gone to the wrong place: `hintAction` with a link, "Change number" (or "Use a recovery code"). It sits after the hint and is not read as part of it.
5. **Check as the last character arrives, and keep the Verify button.** Start the check in `onComplete` (it runs once, when the code is typed, pasted or filled in from the SMS). Keep a visible `type="submit"` Button at the field's size for manual entry and after an error; never disable it to wait for a full code: show "Enter all 6 digits of the code" and move focus to the field.
6. **While checking:** `verifying` on the field (busy read-only cells, "Checking the code" announced) and `loading` on the Button. Never move focus out of the field.
7. **On a wrong or expired code:** set `error`, keep the characters (one may be wrong), keep focus in the field, and clear the error as soon as the code changes. Say what to do: "The code is not correct. Check the SMS and try again", "The code has expired. Send a new code". Never "Invalid OTP".
8. **Resend with `OtpResend` in the `resend` slot.** It says in words when a new code can be asked for ("You can ask for a new code in 0:45"), announces only at 1 minute, 30 seconds and the end, then shows a tertiary Button "Send a new code". `wait` matches the service; `onResend` returns a promise. After a new code the field is emptied and focused. Never a disabled button with an unexplained wait; never a live region that speaks every second.
9. **Size:** `lg` (48, the default) on phones beside an `lg` Button; `md` (40) on desktop screens beside an `md` Button. There is no `sm`.
10. **Length and characters:** `length` 6 by default; 4, 5 and 8 exist. Use what the RSSB service actually sends. Letters and digits (a recovery code) take `charset="alphanumeric"`. 6 is drawn 3 + 3 and 8 is 4 + 4, with no dash.
11. **Disabled** only when no code can be typed now (too many tries): the hint says why and when to try again; leave out the resend part while it is locked.
12. **Never restyle and never mask.** `className` is layout only (margin, grid placement). No placeholder in the cells, no hidden characters.
13. **Words come from the translation files:** the label, hint and errors are your strings; the countdown, resend and "Checking the code" words and the hidden "Error:" come from the one `FieldTextProvider` that translates every form control, once per language.

## Good examples

### Sign in with a code by SMS

```tsx
"use client";
import { OtpInput, OtpResend } from "@/components/ui/otp-input";

export function SignInCodeField({ resend }: { resend: () => Promise<void> }) {
  return (
    <OtpInput
      label="Verification code"
      hint="Enter the 6-digit code we sent to the number ending 4512"
      hintAction={
        <a href="/sign-in" className="rounded-sm text-link underline hover:text-link-hover focus-visible:focus-ring">
          Change number
        </a>
      }
      name="code"
      resend={<OtpResend wait={45} onResend={resend} />}
    />
  );
}
```

### Confirm a payment of 45,000 RWF

The amount is in the hint, so the person knows what the code approves; the label names the code and the Button repeats the action.

```tsx
"use client";
import { Button } from "@/components/ui/button";
import { OtpInput } from "@/components/ui/otp-input";

export function PaymentCode({ verifying, error, onConfirm }: { verifying: boolean; error?: string; onConfirm: (code: string) => void }) {
  return (
    <div className="grid gap-24">
      <OtpInput
        label="Payment code"
        hint="To pay 45,000 RWF, enter the 6-digit code we sent to the number ending 4512"
        name="paymentCode"
        onComplete={onConfirm}
        verifying={verifying}
        error={error}
      />
      <div className="flex">
        <Button type="submit" size="lg" loading={verifying}>
          Confirm payment
        </Button>
      </div>
    </div>
  );
}
```

### A wrong code

The digits stay; the error sits under the cells, in place of the hint, and says what to do.

```tsx
import { OtpInput } from "@/components/ui/otp-input";

export function WrongCode() {
  return (
    <OtpInput
      label="Verification code"
      hint="Enter the 6-digit code we sent to the number ending 4512"
      name="code"
      defaultValue="417690"
      error="The code is not correct. Check the SMS and try again"
    />
  );
}
```

### An expired code with the way out

```tsx
"use client";
import { OtpInput, OtpResend } from "@/components/ui/otp-input";

export function ExpiredCode({ resend }: { resend: () => Promise<void> }) {
  return (
    <OtpInput
      label="Verification code"
      hint="Enter the 6-digit code we sent to the number ending 4512"
      name="code"
      error="The code has expired. Send a new code"
      resend={<OtpResend wait={0} onResend={resend} />}
    />
  );
}
```

### Employer administrator on a desktop

`md` cells beside an `md` Button; the hintAction offers the recovery code.

```tsx
import { Button } from "@/components/ui/button";
import { OtpInput } from "@/components/ui/otp-input";

export function EmployerTwoStep() {
  return (
    <div className="grid gap-24">
      <OtpInput
        size="md"
        label="Verification code"
        hint="Enter the 6-digit code we sent to the number ending 0917"
        hintAction={
          <a href="/employer/sign-in/recovery" className="rounded-sm text-link underline hover:text-link-hover focus-visible:focus-ring">
            Use a recovery code
          </a>
        }
        name="code"
      />
      <div className="flex">
        <Button type="submit">Verify code</Button>
      </div>
    </div>
  );
}
```

### A recovery code with letters

```tsx
import { OtpInput } from "@/components/ui/otp-input";

export function RecoveryCode() {
  return (
    <OtpInput
      length={8}
      charset="alphanumeric"
      size="md"
      label="Recovery code"
      hint="One of the 8-character codes you saved when you turned on two-step verification"
      name="recoveryCode"
    />
  );
}
```

### A code by USSD

```tsx
import { OtpInput } from "@/components/ui/otp-input";

export function CodeByUssd() {
  return (
    <OtpInput
      label="Verification code"
      hint={
        <>
          Dial <span className="text-caption-bold">*876*4044#</span> from the phone number registered with RSSB, then enter the 6-digit code you receive
        </>
      }
      name="code"
    />
  );
}
```

### The words in French

```tsx
import type { ReactNode } from "react";
import { FieldTextProvider } from "@/components/ui/field";

export function CodeWordsFr({ children }: { children: ReactNode }) {
  return (
    <FieldTextProvider
      text={{
        errorPrefix: "Erreur :",
        verifying: "Vérification du code",
        resendWait: "Vous pourrez demander un nouveau code dans {time}",
        resendAction: "Envoyer un nouveau code",
        resendSent: "Nous vous avons envoyé un nouveau code",
      }}
    >
      {children}
    </FieldTextProvider>
  );
}
```

## Bad examples, with the fix

### A code typed into a number field

```tsx bad raw-element
export function CodeField() {
  return <input type="number" name="code" placeholder="OTP code" />;
}
```

Fix: a number field drops a leading 0 and a placeholder is not a label. Use OtpInput: one text input with the number keyboard, autofill from the SMS and a visible label.

```tsx
import { OtpInput } from "@/components/ui/otp-input";

export function CodeField() {
  return <OtpInput label="Verification code" hint="Enter the 6-digit code we sent to the number ending 4512" name="code" />;
}
```

### Props from another OTP library

```tsx bad unknown-prop
import { OtpInput } from "@/components/ui/otp-input";

export function CodeField() {
  return <OtpInput label="Verification code" numInputs={6} separator="-" isLoading />;
}
```

Fix: `length` sets the cells (6 is the default, drawn 3 + 3 with no dash) and `verifying` is the busy state.

```tsx
import { OtpInput } from "@/components/ui/otp-input";

export function CodeField({ verifying }: { verifying: boolean }) {
  return <OtpInput label="Verification code" hint="Enter the 6-digit code we sent to the number ending 4512" verifying={verifying} />;
}
```

### A small size in a dense row

```tsx bad unknown-value
import { OtpInput } from "@/components/ui/otp-input";

export function CodeField() {
  return <OtpInput size="sm" label="Verification code" />;
}
```

Fix: there is no `sm`: use `md` beside `md` Buttons on a desktop, `lg` on phones.

```tsx
import { OtpInput } from "@/components/ui/otp-input";

export function CodeField() {
  return <OtpInput size="md" label="Verification code" hint="Enter the 6-digit code we sent to the number ending 0917" />;
}
```

### Restyled cells

```tsx bad colour-literal
import { OtpInput } from "@/components/ui/otp-input";

export function CodeField() {
  return <OtpInput label="Verification code" className="bg-[#f5f5f5]" />;
}
```

Fix: leave the colours to the component; `className` is for layout only.

### A disabled Verify button and a timer that talks every second

Review only: the linter cannot see the behaviour.

```tsx bad
"use client";
import { Button } from "@/components/ui/button";
import { OtpInput } from "@/components/ui/otp-input";

export function CodeStep({ code, seconds }: { code: string; seconds: number }) {
  return (
    <div className="grid gap-24">
      <OtpInput label="Verification code" value={code} />
      <p aria-live="polite" className="text-caption-medium text-muted">
        Resend in {seconds}s
      </p>
      <div className="flex">
        <Button size="lg" disabled={code.length < 6}>
          Verify code
        </Button>
      </div>
    </div>
  );
}
```

Fix: keep the Button enabled and say "Enter all 6 digits of the code" when it is pressed too early; put an OtpResend in the `resend` slot, which announces only at 1 minute, 30 seconds and the end.
