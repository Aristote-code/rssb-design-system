# Photo capture: rules for agents

A FileUpload for one photo taken with the camera (an ID card, a document, a face): the phone's camera through the file input's capture attribute, a viewfinder with a guide on a computer, choosing a file always; then the preview with Retake and Remove. Facts (props, values, tokens) are in [photo-capture.spec.json](photo-capture.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/photo-capture.tsx` to `components/ui/photo-capture.tsx` unchanged (it needs the RSSB FileUpload, Modal, Button, Spinner, `field.tsx` and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
"use client";
import { PhotoCapture } from "@/components/ui/photo-capture";

export function IdPhoto() {
  return <PhotoCapture label="Photo of your national ID card" hint="JPG, PNG or HEIC, up to 10 MB. All four corners showing." maxSize={10 * 1024 * 1024} required />;
}
```

## Rules

1. **For one photo of a thing:** an ID card, a paper document, a face for a card. Several files, or PDFs, are a `FileUpload`.
2. **Pick the frame:** `id-card`, `document` or `face`. The viewfinder shot is cropped to it, and the preview keeps its shape.
3. **Pick the camera:** `facing="environment"` (back, default) for things, `"user"` (front) for a face.
4. **Say the rules in the hint:** types, size and what a good photo shows. Set `maxSize` to what the server takes.
5. **Never make the camera the only way.** Choose photo stays; a refused or missing camera falls back to it.
6. **Name the file** after what it is with `fileName` ("national-id.jpg").
7. **Validate on submit** with `error` ("Add a photo of your ID card"); never disable the submit button.

## Good examples

### An ID card

```tsx
"use client";
import { PhotoCapture } from "@/components/ui/photo-capture";

export function IdCard() {
  return <PhotoCapture label="Photo of your national ID card" hint="JPG, PNG or HEIC, up to 10 MB." maxSize={10 * 1024 * 1024} fileName="national-id.jpg" required />;
}
```

### A document page

```tsx
"use client";
import { PhotoCapture } from "@/components/ui/photo-capture";

export function DischargeSummary() {
  return <PhotoCapture label="Photo of the discharge summary" frame="document" hint="The whole page, flat and in good light." required />;
}
```

### A face for the member card

```tsx
"use client";
import { PhotoCapture } from "@/components/ui/photo-capture";

export function MemberPhoto() {
  return <PhotoCapture label="Your photo for the medical insurance card" frame="face" facing="user" fileName="member-photo.jpg" required />;
}
```

### Controlled, with an error on submit

```tsx
"use client";
import { PhotoCapture } from "@/components/ui/photo-capture";

export function ScenePhoto({ photo, onChange, tried }: { photo: File | null; onChange: (f: File | null) => void; tried: boolean }) {
  return <PhotoCapture label="Photo of the accident scene" frame="document" value={photo} onPhotoChange={onChange} error={tried && !photo ? "Add a photo of the accident scene" : undefined} required />;
}
```

## Bad examples, with the fix

### A frame that does not exist

```tsx bad unknown-value
import { PhotoCapture } from "@/components/ui/photo-capture";

export function Passport() {
  return <PhotoCapture frame="passport" label="Photo of your passport" />;
}
```

Fix: `frame="id-card"` for a card, `"document"` for a page.

### Several photos

```tsx bad unknown-prop
import { PhotoCapture } from "@/components/ui/photo-capture";

export function Evidence() {
  return <PhotoCapture multiple label="Photos of the scene" />;
}
```

Fix: PhotoCapture takes one photo. For several, use `FileUpload` with `multiple` and `accept="image/*"`.

### A recoloured preview

```tsx bad colour-literal
import { PhotoCapture } from "@/components/ui/photo-capture";

export function IdCard() {
  return <PhotoCapture className="bg-[#000000]" label="Photo of your national ID card" />;
}
```

Fix: leave the colours alone; the preview sits on bg-subtle in both themes.
