# Toast: rules for agents

A short notice in the corner of the screen that confirms what the person just did and closes on its own. Facts (props, values, tokens) are in [toast.spec.json](toast.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/toast.tsx` to `components/ui/toast.tsx` unchanged (it needs `docs/lib/cn.ts`, the RSSB Button and Icon, `tokens.css` and the RSSB preset, and nothing to install). Put `ToastProvider` once around the app, then call `toast()`:

```tsx
"use client";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function CopyMemberNumber() {
  const { toast } = useToast();
  return (
    <Button variant="outline" size="sm" leadingIcon="copy" onClick={() => toast({ tone: "success", title: "Member number copied" })}>
      Copy
    </Button>
  );
}
```

## Rules

1. **Only for the result of something the person just did:** saved, copied, downloaded, removed, sent. Never news, promotions or system notices (an Alert banner).
2. **Never the only report of an error.** An `error` toast also shows the error where it happened (an Alert, a field error, the Error summary). The toast points at it.
3. **Words.** `title`: a few words in the past tense, sentence case, no full stop ("Statement downloaded"). `description`: one optional sentence. Plain text: it is what is announced.
4. **At most one action**, a short verb ("Undo", "Try again", "View claim"), and the same action must exist elsewhere on the page.
5. **Timing is the provider's:** 6 seconds for info and success, 10 for a warning or a toast with an action, errors until dismissed. Timers pause on hover, focus and a hidden tab. Do not shorten them.
6. **Placement is the provider's:** bottom right, 400 wide, newest last, three at most; full width at the bottom on phones. Never position toasts yourself.
7. **The end of a long task** (a submitted claim, a payment) gets a confirmation page or a success Alert, not a toast.
8. **Replace, don't pile up.** Pass the same `id` when a toast is about the same thing (a retry turns the error into a success).
9. **Translations.** Translate the hidden status words, the close label and the region name with `text` on `ToastProvider`.

## Good examples

### Provider around the app

```tsx
import { ToastProvider } from "@/components/ui/toast";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
```

### Saved

```tsx
"use client";

import { useToast } from "@/components/ui/toast";

export function useSaveBankDetails() {
  const { toast } = useToast();
  return async (details: FormData) => {
    await fetch("/api/bank-details", { method: "POST", body: details });
    toast({ tone: "success", title: "Bank details saved" });
  };
}
```

### Undo a removal

```tsx
"use client";

import { useToast } from "@/components/ui/toast";

export function useRemoveDependant(restore: (name: string) => void) {
  const { toast } = useToast();
  return (name: string) => toast({ title: `${name} removed`, action: { label: "Undo", onClick: () => restore(name) } });
}
```

### Error shown where it happened too

```tsx
"use client";

import * as React from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function UploadCertificate() {
  const { toast } = useToast();
  const [failed, setFailed] = React.useState(false);
  return (
    <div className="grid gap-12">
      <Button
        variant="outline"
        onClick={() => {
          setFailed(true);
          toast({ tone: "error", title: "Upload failed", description: "The birth certificate is larger than 5 MB." });
        }}
      >
        Upload birth certificate
      </Button>
      <Alert tone="error" open={failed}>
        The birth certificate is larger than 5 MB. Upload a smaller scan or photo.
      </Alert>
    </div>
  );
}
```

### Retry with the same id

```tsx
"use client";

import { useToast } from "@/components/ui/toast";

export function useStatementDownload(download: () => Promise<void>) {
  const { toast } = useToast();
  const run = async () => {
    try {
      await download();
      toast({ id: "statement", tone: "success", title: "Statement downloaded" });
    } catch {
      toast({ id: "statement", tone: "error", title: "Statement not downloaded", action: { label: "Try again", onClick: run } });
    }
  };
  return run;
}
```

### French words for the region

```tsx
import { ToastProvider } from "@/components/ui/toast";

export function FrenchShell({ children }: { children: React.ReactNode }) {
  return <ToastProvider text={{ success: "Succès", error: "Erreur", dismiss: "Fermer" }}>{children}</ToastProvider>;
}
```

## Bad examples, with the fix

### A position prop

```tsx bad unknown-prop
import { ToastProvider } from "@/components/ui/toast";

export function TopToasts({ children }: { children: React.ReactNode }) {
  return <ToastProvider position="top-center">{children}</ToastProvider>;
}
```

Fix: leave placement to the provider (bottom right; bottom on phones).

### A static toast restyled

```tsx bad colour-literal
import { Toast } from "@/components/ui/toast";

export function Restyled() {
  return <Toast className="bg-[#e7f8ee]" tone="success" title="Saved" />;
}
```

Fix: leave the look to the component; the tone draws its icon.

### A tone that does not exist

```tsx bad unknown-value
import { Toast } from "@/components/ui/toast";

export function Danger() {
  return <Toast tone="danger" title="Payment failed" />;
}
```

Fix: `tone="error"`, and show the error where it happened too.

### The old prop name

```tsx bad unknown-prop
import { Toast } from "@/components/ui/toast";

export function Saved() {
  return <Toast variant="success" title="Bank details saved" />;
}
```

Fix: `tone="success"`, in `toast()` too (`toast({ tone: "success", title: "Bank details saved" })`). `variant` still works for one release, and `npm run lint:usage` names the new prop.

### The only report of a failed payment (review only)

A payment page that shows "Payment failed" only as a toast. Fix: an error Alert on the payment page with what to do, and the toast at most pointing at it.
