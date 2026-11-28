# Signature pad: rules for agents

Where a person signs a claim or a declaration on screen: draw with a finger, pen or mouse, or type the full name, with Undo and Clear; the product gets a PNG in dark ink on white. Facts (props, values, tokens) are in [signature-pad.spec.json](signature-pad.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/signature-pad.tsx` to `components/ui/signature-pad.tsx` unchanged (it needs the RSSB `field.tsx`, Input, SegmentedControl, Button and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
"use client";
import { SignaturePad } from "@/components/ui/signature-pad";

export function SignClaim() {
  return <SignaturePad label="Your signature" hint="By signing you confirm that the information in this claim is correct." required />;
}
```

## Rules

1. **For signing on screen:** a claim, a monthly declaration, a medical form. A tick to agree is a `Checkbox`; a signature adds weight, not a different meaning.
2. **Keep Type on.** It is how keyboard and screen reader users sign. Set `allowTyped={false}` only when another accessible way to sign is on the same screen.
3. **Say what signing means** in `hint`, in one sentence.
4. **Check it on submit.** Show `error` ("Sign the declaration to send it"); never disable the submit button.
5. **Store the PNG with who, when and where.** `onSignatureChange` gives `{ mode, dataUrl, name }`; the drawing alone does not prove identity.
6. **Give it the form's width.** The pad keeps its 5:2 shape and redraws strokes on resize.
7. **Never restyle the pad.**

## Good examples

### Sign a claim

```tsx
"use client";
import { SignaturePad } from "@/components/ui/signature-pad";

export function SignClaim() {
  return <SignaturePad label="Your signature" hint="By signing you confirm that the information in this claim is correct." name="signature" required />;
}
```

### Keep the PNG

```tsx
"use client";
import { SignaturePad, type SignatureValue } from "@/components/ui/signature-pad";

export function DoctorSignature({ onSigned }: { onSigned: (v: SignatureValue) => void }) {
  return <SignaturePad label="Signature of the treating doctor" onSignatureChange={onSigned} required />;
}
```

### Start with the typed name

```tsx
"use client";
import { SignaturePad } from "@/components/ui/signature-pad";

export function TypedSignature() {
  return <SignaturePad label="Your signature" defaultMode="type" required />;
}
```

### Error on submit

```tsx
"use client";
import { SignaturePad } from "@/components/ui/signature-pad";

export function RequiredSignature({ tried, signed }: { tried: boolean; signed: boolean }) {
  return <SignaturePad label="Signature of the authorised person" error={tried && !signed ? "Sign the declaration to send it" : undefined} required />;
}
```

## Bad examples, with the fix

### A prop the pad does not have

```tsx bad unknown-prop
import { SignaturePad } from "@/components/ui/signature-pad";

export function BlueInk() {
  return <SignaturePad penColor="blue" label="Your signature" />;
}
```

Fix: the ink follows the theme on screen and is always dark on white in the PNG.

### A fixed height

```tsx bad arbitrary-length
import { SignaturePad } from "@/components/ui/signature-pad";

export function SmallPad() {
  return <SignaturePad className="h-[80px]" label="Your signature" />;
}
```

Fix: give it a width through layout; the pad keeps its 5:2 shape.

### A mode that does not exist

```tsx bad unknown-value
import { SignaturePad } from "@/components/ui/signature-pad";

export function Upload() {
  return <SignaturePad defaultMode="upload" label="Your signature" />;
}
```

Fix: `defaultMode="draw"` or `"type"`. A scanned signature is a `FileUpload`.
