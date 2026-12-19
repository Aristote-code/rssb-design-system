# Email preview: rules for agents

Shows an RSSB email as the person will get it: the sender, the subject and the first line, then the email itself in a sandboxed frame at a phone (360) or desktop (600) width, with its plain-text twin a click away. For the docs and for a back-office screen where staff check a message before it goes out. Facts (props, values, tokens) are in [email-preview.spec.json](email-preview.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/email-preview.tsx` to `components/ui/email-preview.tsx` unchanged (it needs the RSSB SegmentedControl, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), and the email files `docs/registry/email/email.ts`, `templates.ts` and `email-tokens.ts` to `lib/email/`, then:

```tsx
import { renderEmail } from "@/lib/email/email";
import { applicationReceived, rssbSender } from "@/lib/email/templates";
import { EmailPreview } from "@/components/ui/email-preview";

export function ReviewEmail() {
  const email = renderEmail(
    applicationReceived(rssbSender("https://www.rssb.rw/email/rssb-logo.png"), {
      firstName: "Aline",
      service: "old-age pension",
      reference: "PA2502A014",
      days: 30,
      followUrl: "https://www.rssb.rw/applications/PA2502A014",
    }),
  );
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} plainText={email.text} />;
}
```

## Rules

1. **The email comes from the email templates** (renderEmail of a ready template, or of an EmailLayout built from the parts, in `docs/registry/email/`). Never hand it HTML written for the occasion, and never draw an email with screen components.
2. **Show what the inbox shows first:** the sender, the subject and the first line (the preheader). Pass `plainText` so the plain-text twin can be checked too.
3. **Check both widths and both colour schemes** before a new email goes out: `defaultWidth="phone"`, `colorScheme="dark"`.
4. **The preview never sends.** Its links are inert. The Send button sits outside it, with the screen's other actions.
5. **Never restyle.** `className` is for layout only (margin, width in its column).

## Good examples

### The default, desktop width

```tsx
import { EmailPreview } from "@/components/ui/email-preview";

export function Preview({ email }: { email: { subject: string; preheader: string; html: string; text: string } }) {
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} plainText={email.text} />;
}
```

### At a phone's width first

```tsx
import { EmailPreview } from "@/components/ui/email-preview";

export function PhonePreview({ email }: { email: { subject: string; preheader: string; html: string } }) {
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} defaultWidth="phone" />;
}
```

### In a dark mail app

```tsx
import { EmailPreview } from "@/components/ui/email-preview";

export function DarkPreview({ email }: { email: { subject: string; preheader: string; html: string } }) {
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} colorScheme="dark" />;
}
```

### Checked before sending

```tsx
import { Button } from "@/components/ui/button";
import { EmailPreview } from "@/components/ui/email-preview";

export function CheckEmail({ email }: { email: { subject: string; preheader: string; html: string; text: string } }) {
  return (
    <section aria-labelledby="check-email" className="flex flex-col gap-16">
      <div className="flex flex-wrap items-center justify-between gap-16">
        <h2 id="check-email" className="m-0 text-highlight-medium text-primary">
          Check the email to Aline Uwase
        </h2>
        <Button leadingIcon="directbox-send">Send email</Button>
      </div>
      <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject={email.subject} preheader={email.preheader} html={email.html} plainText={email.text} />
    </section>
  );
}
```

## Bad examples, with the fix

### A width that does not exist

```tsx bad unknown-value
import { EmailPreview } from "@/components/ui/email-preview";

export function Preview({ html }: { html: string }) {
  return <EmailPreview from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject="Payment sent" preheader="RWF 694,842 sent" html={html} defaultWidth="tablet" />;
}
```

Fix: `defaultWidth="phone"` (360) or `"desktop"` (600, the default).

### Restyled with a literal colour

```tsx bad colour-literal
import { EmailPreview } from "@/components/ui/email-preview";

export function Preview({ html }: { html: string }) {
  return <EmailPreview className="bg-[#f4f5f8]" from={{ name: "RSSB", address: "no-reply@rssb.rw" }} subject="Payment sent" preheader="RWF 694,842 sent" html={html} />;
}
```

Fix: leave the colours to the component: the frame is `bg-surface`, the email sits on `bg-canvas`.

### The plain-text email in text, the words in labels

```tsx bad unknown-prop unknown-value
import { EmailPreview } from "@/components/ui/email-preview";

export function Preview({ email }: { email: { subject: string; preheader: string; html: string; text: string } }) {
  return (
    <EmailPreview
      from={{ name: "RSSB", address: "no-reply@rssb.rw" }}
      subject={email.subject}
      preheader={email.preheader}
      html={email.html}
      text={email.text}
      labels={{ from: "De" }}
    />
  );
}
```

Fix: `plainText={email.text}` for the plain-text twin and `text={{ from: "De" }}` for the preview's own words. The old props, and a string in `text`, still work for one release.
