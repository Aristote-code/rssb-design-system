# Sign-in pages: rules for agents

The frame of every sign-in page: the logo and the language switcher on top, one centred card with a title and the form, and a line under it. Facts (props, values, tokens) are in [auth-layout.spec.json](auth-layout.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/auth-layout.tsx` to `components/ui/auth-layout.tsx` unchanged (it needs `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { AuthLayout } from "@/components/ui/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SignInPage() {
  return (
    <main>
      <AuthLayout logo={<img src="/rssb-logo.svg" alt="RSSB" />} title="Sign in">
        <Input required label="National ID" inputMode="numeric" autoComplete="username" />
        <Input required label="Password" type="password" autoComplete="current-password" />
        <Button className="w-full">Sign in</Button>
      </AuthLayout>
    </main>
  );
}
```

## Rules

1. **Every page before sign-in** uses it: sign in, forgot password, verify the code, a locked account, a changed password. Render it inside the page's `<main>`.
2. **One task, one primary Button,** full width, at the end of the form.
3. **The language switcher in `language`,** so people change language before they type.
4. **A failed sign-in** is an error `Alert` above the fields that never says which field was wrong, and says how many tries are left.
5. **A state page** (code sent, locked, changed) takes a `FeaturedIcon` in `icon`; a locked account says until when and gives the way out, never a disabled form.
6. **Codes** use `OtpInput` with `OtpResend`; every field sets its autocomplete (username, current-password, one-time-code).

## Good examples

### Forgot password

```tsx
import { AuthLayout } from "@/components/ui/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";

export function ForgotPassword() {
  return (
    <AuthLayout
      logo={<img src="/rssb-logo.svg" alt="RSSB" />}
      title="Reset your password"
      description="Enter your National ID. We will send a code to the phone number on your account."
      footer={<Link href="/sign-in" arrow="back">Back to sign in</Link>}
    >
      <Input required label="National ID" inputMode="numeric" autoComplete="username" />
      <Button className="w-full">Send code</Button>
    </AuthLayout>
  );
}
```

### Verify the code

```tsx
"use client";
import { AuthLayout } from "@/components/ui/auth-layout";
import { Button } from "@/components/ui/button";
import { FeaturedIcon } from "@/components/ui/featured-icon";
import { OtpInput, OtpResend } from "@/components/ui/otp-input";

export function VerifyCode({ resend }: { resend: () => Promise<void> }) {
  return (
    <AuthLayout logo={<img src="/rssb-logo.svg" alt="RSSB" />} icon={<FeaturedIcon icon="sms" size="lg" />} title="Enter the code" description="We sent a 6-digit code to the number ending 4512.">
      <OtpInput label="Verification code" hideLabel name="code" resend={<OtpResend wait={45} onResend={resend} />} />
      <Button className="w-full">Verify</Button>
    </AuthLayout>
  );
}
```

### A failed sign-in

```tsx
import { Alert } from "@/components/ui/alert";
import { AuthLayout } from "@/components/ui/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SignInFailed() {
  return (
    <AuthLayout logo={<img src="/rssb-logo.svg" alt="RSSB" />} title="Sign in">
      <Alert variant="error" live="assertive" title="National ID or password is wrong">
        Check both and try again. After 2 more tries your account is locked for 30 minutes.
      </Alert>
      <Input required label="National ID" inputMode="numeric" autoComplete="username" />
      <Input required label="Password" type="password" autoComplete="current-password" />
      <Button className="w-full">Sign in</Button>
    </AuthLayout>
  );
}
```

### A locked account

```tsx
import { AuthLayout } from "@/components/ui/auth-layout";
import { Button } from "@/components/ui/button";
import { FeaturedIcon } from "@/components/ui/featured-icon";

export function Locked() {
  return (
    <AuthLayout
      logo={<img src="/rssb-logo.svg" alt="RSSB" />}
      icon={<FeaturedIcon icon="lock" tone="warning" size="lg" />}
      title="Your account is locked"
      description="Too many wrong passwords. Try again after 10:45, or reset your password now."
    >
      <Button className="w-full">Reset password</Button>
    </AuthLayout>
  );
}
```

## Bad examples, with the fix

### A prop the component does not have

```tsx bad unknown-prop
import { AuthLayout } from "@/components/ui/auth-layout";

export function SignIn() {
  return (
    <AuthLayout heading="Sign in" title="Sign in">
      <p>Form</p>
    </AuthLayout>
  );
}
```

Fix: the page's h1 is `title`; the line under it is `description`.

### A card of its own

```tsx bad unknown-class
import { AuthLayout } from "@/components/ui/auth-layout";

export function ShadowCard() {
  return (
    <AuthLayout className="shadow-2xl" title="Sign in">
      <p>Form</p>
    </AuthLayout>
  );
}
```

Fix: the card's edge and shadow come from the layout; `className` is for layout only.

### A disabled form for a locked account (review only)

```tsx bad
import { AuthLayout } from "@/components/ui/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LockedForm() {
  return (
    <AuthLayout title="Sign in">
      <Input label="National ID" disabled />
      <Button disabled>Sign in</Button>
    </AuthLayout>
  );
}
```

Fix: replace the form with the locked state: until when, and Reset password.
