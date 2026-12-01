# Text message preview: rules for agents

A text message RSSB sends, drawn as Android and iOS show it, with the characters and message parts it takes. For writing and checking message copy; the writing rules are on the Text message page (`/components/text-message`). Facts (props, values, tokens) are in [sms-preview.spec.json](sms-preview.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/sms-preview.tsx` to `components/ui/sms-preview.tsx` unchanged (it needs the RSSB Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { SmsPreview } from "@/components/ui/sms-preview";

export function PaymentMessage() {
  return <SmsPreview messages={["RSSB: Aline, we sent your pension of RWF 694,842 to your Bank of Kigali account on 28 Nov. Ref PY2611B207. Questions? Call 4044 free."]} />;
}
```

## Rules

1. **Both looks, side by side** (`platform="both"`, the default): members have both. One look (`"android"` or `"ios"`) only where a page lists many messages.
2. **The message is written to the rules**: "RSSB:" first, one job, the reference, 4044 as the only number, no link but www.rssb.rw written in full, never a request for a PIN, a password or a code, the first name only.
3. **Keep to the basic set**: a curly quote, a long dash, a thin space or an accented letter the set lacks halves what a message holds; the count names it. Amounts as RWF 694,842, with a plain space (DESIGN.md, Writing).
4. **maxParts** is the product's limit (2 by default); past it the count warns. Shorten the message; never raise the limit to fit one.
5. **Never restyle.** The platforms' colours are the component's tokens; `className` is for layout only.

## Good examples

### Both looks (the default)

```tsx
import { SmsPreview } from "@/components/ui/sms-preview";

export function ApplicationMessage() {
  return <SmsPreview messages={["RSSB: Aline, we received your pension application PA2502A014. We will reply within 30 working days. Follow it on www.rssb.rw or call 4044."]} />;
}
```

### One look, in a list of messages

```tsx
import { SmsPreview } from "@/components/ui/sms-preview";

export function CodeMessage() {
  return <SmsPreview platform="android" messages={["RSSB: 482193 is your sign-in code. It works for 10 minutes. Never share it: RSSB will never ask for it."]} />;
}
```

### The time the phone shows

```tsx
import { SmsPreview } from "@/components/ui/sms-preview";

export function SurvivorMessage() {
  return <SmsPreview platform="ios" time="Tuesday 20:21" clock="20:21" messages={["RSSB: We are very sorry for the loss of Julie Ineza. Her pension has been stopped and we will write to her dependants. For help, call 4044."]} />;
}
```

### A tighter limit

```tsx
import { SmsPreview } from "@/components/ui/sms-preview";

export function OnePartOnly() {
  return <SmsPreview maxParts={1} messages={["RSSB: 482193 is your sign-in code. It works for 10 minutes."]} />;
}
```

## Bad examples, with the fix

### A platform that does not exist

```tsx bad unknown-value
import { SmsPreview } from "@/components/ui/sms-preview";

export function Message() {
  return <SmsPreview platform="windows" messages={["RSSB: Your payment is on its way. Call 4044."]} />;
}
```

Fix: `platform="android"`, `"ios"` or `"both"` (the default).

### Restyled with a literal colour

```tsx bad colour-literal
import { SmsPreview } from "@/components/ui/sms-preview";

export function Message() {
  return <SmsPreview className="bg-[#e9e9eb]" messages={["RSSB: Your payment is on its way. Call 4044."]} />;
}
```

Fix: leave the colours to the component: the bubbles are its own tokens, light and dark.
