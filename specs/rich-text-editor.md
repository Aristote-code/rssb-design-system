# Rich text editor: rules for agents

A small editor for formatted notes: bold, italic, bulleted and numbered lists and links, a soft character count, and clean HTML out. Facts (props, values, tokens) are in [rich-text-editor.spec.json](rich-text-editor.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/rich-text-editor.tsx` to `components/ui/rich-text-editor.tsx` unchanged (it needs the RSSB `field.tsx`, Button, Input and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset; no editor library), then:

```tsx
"use client";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

export function OfficerComment() {
  return <RichTextEditor label="Officer's comment" hint="What you checked and what the member needs to do next." characterLimit={1000} required />;
}
```

## Rules

1. **Only where formatting helps the reader:** a list of missing documents, a link to the rules, a decision reason. Plain text is a `Textarea`.
2. **Four formats, on purpose:** bold, italic, lists, links. There are no headings, colours, sizes or images.
3. **Store the HTML it gives** (`onValueChange`, or the hidden input with `name`). It is cleaned to p, ul, ol, li, strong, em, a and br; clean it again on the server.
4. **A soft limit:** `characterLimit` counts text, not formatting; refuse an over-limit note on submit.
5. **Check on submit** with `error`; never disable the submit button.
6. **Pasting keeps the words only.** Do not work around it.
7. **Never restyle.** `className` is layout only.

## Good examples

### An officer's comment

```tsx
"use client";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

export function OfficerComment() {
  return <RichTextEditor label="Officer's comment" hint="What you checked and what the member needs to do next." characterLimit={1000} required />;
}
```

### Starting from saved HTML

```tsx
"use client";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

export function EditNote({ saved, onSave }: { saved: string; onSave: (html: string) => void }) {
  return <RichTextEditor label="Note on the member's file" defaultValue={saved} onValueChange={onSave} rows={4} />;
}
```

### In a form, checked on submit

```tsx
"use client";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

export function ReturnMessage({ tried, html, onChange }: { tried: boolean; html: string; onChange: (h: string) => void }) {
  return <RichTextEditor label="What the member needs to send" onValueChange={onChange} error={tried && !html ? "Say what the member needs to send" : undefined} name="message" required />;
}
```

### Kinyarwanda

```tsx
"use client";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

export function CommentRw() {
  return <RichTextEditor label="Igitekerezo cy'umukozi" text={{ bulletList: "Urutonde", numberedList: "Nimero", bold: "Inyuguti zibyibushye" }} required />;
}
```

## Bad examples, with the fix

### A heading button

```tsx bad unknown-prop
import { RichTextEditor } from "@/components/ui/rich-text-editor";

export function Notes() {
  return <RichTextEditor headings label="Notes" />;
}
```

Fix: there are no headings by design. A long structured document is not a note.

### A fixed height

```tsx bad arbitrary-length
import { RichTextEditor } from "@/components/ui/rich-text-editor";

export function Notes() {
  return <RichTextEditor className="h-[300px]" label="Notes" />;
}
```

Fix: `rows={8}` sets the height in lines; the box grows with the text.

### Coloured text

```tsx bad colour-literal
import { RichTextEditor } from "@/components/ui/rich-text-editor";

export function Notes() {
  return <RichTextEditor className="text-[#b42318]" label="Notes" />;
}
```

Fix: notes have no colours; use bold for what matters, and an Alert for a warning.
