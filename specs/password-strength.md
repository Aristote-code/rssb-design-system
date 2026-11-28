# Password strength: rules for agents

The strength meter (three bars and a word) and the rules checklist under a new-password Input. Each rule is ticked as it is met. Facts (props, values, tokens) are in [password-strength.spec.json](password-strength.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/password-strength.tsx` to `components/ui/password-strength.tsx` unchanged (it needs the RSSB Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import * as React from "react";
import { Input } from "@/components/ui/input";
import { PasswordStrength } from "@/components/ui/password-strength";

export function Example() {
  const [password, setPassword] = React.useState("");
  return (
    <div className="flex flex-col gap-8">
      <Input label="New password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="password-rules" />
      <PasswordStrength id="password-rules" value={password} />
    </div>
  );
}
```

## Rules

1. **Only under a new password** (create an account, reset, change), never under a sign-in password.
2. **Wire it as the description:** an `id` on PasswordStrength, the same id in the Input's `aria-describedby`, `gap-8` between them. Leave the Input's own `hint` out.
3. **Show every rule from the start.** Never reveal rules one by one or only after an error.
4. **The rules match the server's.** Pass the same list with `rules`; four at most, each a short noun phrase.
5. **The level is a word and bars,** never colour alone. Use `level` when the product has its own strength check.
6. **The submit check decides.** The checklist guides; on submit, the Input's `error` says what is still missing. Never block typing or paste.
7. **Never restyle.** `className` is layout only.

## Good examples

### New password

```tsx
import * as React from "react";
import { Input } from "@/components/ui/input";
import { PasswordStrength } from "@/components/ui/password-strength";

export function NewPassword() {
  const [password, setPassword] = React.useState("");
  return (
    <div className="flex flex-col gap-8">
      <Input label="New password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="new-password-rules" />
      <PasswordStrength id="new-password-rules" value={password} />
    </div>
  );
}
```

### Staff rules

```tsx
import * as React from "react";
import { Input } from "@/components/ui/input";
import { PasswordStrength, type PasswordRule } from "@/components/ui/password-strength";

const rules: PasswordRule[] = [
  { id: "length", label: "At least 12 characters", test: (v) => v.length >= 12 },
  { id: "number", label: "A number", test: (v) => /\d/.test(v) },
];

export function StaffPassword() {
  const [password, setPassword] = React.useState("");
  return (
    <div className="flex flex-col gap-8">
      <Input label="New password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="staff-rules" />
      <PasswordStrength id="staff-rules" value={password} rules={rules} />
    </div>
  );
}
```

### Checked on submit

```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordStrength, passwordLevel } from "@/components/ui/password-strength";

export function SetPassword() {
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  return (
    <form
      noValidate
      className="flex flex-col gap-16"
      onSubmit={(event) => {
        event.preventDefault();
        setError(passwordLevel(password) === "strong" ? undefined : "Choose a password that meets every rule below");
      }}
    >
      <div className="flex flex-col gap-8">
        <Input label="Password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} error={error} aria-describedby="set-rules" />
        <PasswordStrength id="set-rules" value={password} />
      </div>
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Continue</Button>
      </div>
    </form>
  );
}
```

### A PIN: checklist only

```tsx
import * as React from "react";
import { Input } from "@/components/ui/input";
import { PasswordStrength, type PasswordRule } from "@/components/ui/password-strength";

const rules: PasswordRule[] = [{ id: "digits", label: "Exactly 5 digits", test: (v) => /^\d{5}$/.test(v) }];

export function NewPin() {
  const [pin, setPin] = React.useState("");
  return (
    <div className="flex flex-col gap-8">
      <Input label="New PIN" type="password" inputMode="numeric" autoComplete="new-password" required value={pin} onChange={(e) => setPin(e.target.value)} aria-describedby="pin-rules" />
      <PasswordStrength id="pin-rules" value={pin} rules={rules} hideMeter />
    </div>
  );
}
```

## Bad examples, with the fix

### A hand-made meter

```tsx bad colour-literal
export function Meter() {
  return <div className="h-progress-sm-height w-full bg-[#d92d20]" />;
}
```

Fix: `<PasswordStrength value={password} />`, which draws the meter, the word and the checklist.

### A strength score prop

```tsx bad unknown-prop
import { PasswordStrength } from "@/components/ui/password-strength";

export function Scored({ password }: { password: string }) {
  return <PasswordStrength value={password} score={3} />;
}
```

Fix: `level="strong"` when the product has its own check.

### Under a sign-in password (review only)

A checklist under "Password" on the sign-in screen tells an attacker the rules and worries members who already have an account. Fix: no PasswordStrength on sign-in.
