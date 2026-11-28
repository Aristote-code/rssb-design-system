# QR code: rules for agents

A QR code for a payment reference, a member card or a verification link, on a white plate in both themes, with the value as text under it, Copy and Download. Facts (props, values, tokens) are in [qr-code.spec.json](qr-code.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/qr-code.tsx` to `components/ui/qr-code.tsx` unchanged (it needs the RSSB Button and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset; the encoder is inside, no QR library), then:

```tsx
import { QrCode } from "@/components/ui/qr-code";

export function PaymentReference() {
  return <QrCode label="Payment reference" value="PAY-2026-118734" description="Scan with MoMo or your bank app, or enter the reference." />;
}
```

## Rules

1. **For a value someone scans with another device:** a payment reference, a member card at a facility, a receipt's verification link. A reference that is only read or copied is a `DescriptionItem` with `copyable`.
2. **Always show the value as text.** `label` names it; the value (or `displayValue`) prints under the code, selectable and copyable. Nobody should need a camera.
3. **Encode the shortest value that works.** A reference beats a long link; a short value gives a larger, easier code. Put a link in `value` and the reference in `displayValue` when the code should open a page.
4. **Size by place:** `sm` in a receipt footer or beside text, `md` on a page or in a dialog, `lg` when the code is the point of the screen.
5. **Never restyle the plate.** It is `bg-qr` with `text-qr` modules in both themes; no colour, logo, crop or padding of your own. `errorCorrection="H"` for a printed card that may get worn.
6. **Download only when the code travels:** printed, sent, kept. `downloadName` names the PNG after what it is.
7. **One code per screen.**

## Good examples

### A payment reference to download

```tsx
import { QrCode } from "@/components/ui/qr-code";

export function EmployerPayment() {
  return (
    <QrCode
      label="Payment reference"
      value="PAY-2026-118734"
      description="Scan in MoMo or your bank app."
      downloadName="umucyo-november-PAY-2026-118734.png"
    />
  );
}
```

### A verification link with a short reference

```tsx
import { QrCode } from "@/components/ui/qr-code";

export function ReceiptCheck() {
  return <QrCode label="Receipt" value="https://rssb.rw/verify/RCT-2026-118734" displayValue="RCT-2026-118734" description="Scan to check this receipt on rssb.rw." />;
}
```

### A member card, inline

```tsx
import { QrCode } from "@/components/ui/qr-code";

export function MemberCardCode() {
  return <QrCode layout="inline" size="sm" errorCorrection="Q" label="RSSB number" value="10467015E" description="Show this code at the health facility reception." />;
}
```

### In a receipt footer, without Copy

```tsx
import { QrCode } from "@/components/ui/qr-code";

export function ReceiptFooterCode() {
  return <QrCode size="sm" label="Verify" value="https://rssb.rw/verify/RCT-2026-118734" displayValue="RCT-2026-118734" copyable={false} />;
}
```

### Translated

```tsx
"use client";
import { QrCode } from "@/components/ui/qr-code";

export function PaymentReferenceRw() {
  return (
    <QrCode
      label="Nimero yo kwishyura"
      value="PAY-2026-118734"
      text={{ copy: "Koporora", copied: "Byakoporowe", download: "Kuramo", imageLabel: (label, value) => `QR code ya ${label} ${value}` }}
    />
  );
}
```

## Bad examples, with the fix

### A size that does not exist

```tsx bad unknown-value
import { QrCode } from "@/components/ui/qr-code";

export function BigCode() {
  return <QrCode size="xl" label="Payment reference" value="PAY-2026-118734" />;
}
```

Fix: `size="lg"` (200) is the largest.

### A recoloured plate

```tsx bad colour-literal
import { QrCode } from "@/components/ui/qr-code";

export function BrandedCode() {
  return <QrCode className="text-[#3725c7]" label="Payment reference" value="PAY-2026-118734" />;
}
```

Fix: leave the plate alone; dark on white is what every scanner reads.

### A prop the component does not have

```tsx bad unknown-prop
import { QrCode } from "@/components/ui/qr-code";

export function WithLogo() {
  return <QrCode logo="/rssb-logo.svg" label="Payment reference" value="PAY-2026-118734" />;
}
```

Fix: no logo on the code. Put the logo beside it, or use `errorCorrection="H"` only for wear.
