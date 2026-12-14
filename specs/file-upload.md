# File upload: rules for agents

Where people add the documents a form needs: a labelled drop zone with a Choose file Button and the accepted types and size, then one `FileUploadItem` per file with its progress, outcome and Remove. Facts (props, values, tokens) are in [file-upload.spec.json](file-upload.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/file-upload.tsx` to `components/ui/file-upload.tsx` unchanged (it needs `docs/lib/cn.ts`, the RSSB Field, Button, ProgressBar, DocumentItem and Icon, `tokens.css` and the RSSB preset), then:

```tsx
import { FileUpload } from "@/components/ui/file-upload";

export function Example() {
  return <FileUpload label="Medical report" hint="PDF, JPG or PNG, up to 5 MB" required accept=".pdf,.jpg,.jpeg,.png" maxSize={5 * 1024 * 1024} />;
}
```

## Rules

1. **Say the rules.** The `hint` always gives the accepted types and the maximum size: "PDF, JPG or PNG, up to 5 MB". Set `accept` and `maxSize` to the same rules the server applies.
2. **Upload at once.** Start each upload when the file is added (`onFilesChange`) and show it as a `FileUploadItem` with its `progress`; never hold files until the form is sent.
3. **People stay in control.** `onCancel` while uploading, `onRemove` until the form is sent, `onRetry` after a failure.
4. **Errors name the file and the fix:** "payslip.xlsx is larger than 10 MB. Choose a smaller file". The zone writes these for refused files; pass `error` for what only the product knows ("Add the medical report" on submit). Never "Upload failed".
5. **After sending**, files are records: list them as DocumentItems, not FileUploadItems.
6. **Several files:** `multiple`; each file gets its own row. **One file** (no `multiple`): once its row is in, the zone goes; the row's Remove brings it back to choose another.
7. **Never restyle.** `className` is for layout only.
8. **Translations.** `text` translates every word of the zone and the rows.
9. **A photo taken with the camera** (an ID card, a document, a face) is `PhotoCapture`, which builds on this zone. `actions` adds more outline sm Buttons beside Choose; `icon` changes the tile's bulk icon to what is added.

## Good examples

### Medical report on a claim

```tsx
import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";

export function MedicalReport() {
  return (
    <FileUpload label="Medical report" hint="PDF, JPG or PNG, up to 5 MB" required accept=".pdf,.jpg,.jpeg,.png" maxSize={5 * 1024 * 1024}>
      <FileUploadItem name="medical-report.pdf" size={870400} status="complete" onRemove={() => {}} />
    </FileUpload>
  );
}
```

### A file on its way

```tsx
import { FileUploadItem } from "@/components/ui/file-upload";

export function Uploading() {
  return (
    <ul className="m-0 list-none p-0">
      <FileUploadItem name="national-id-front.jpg" size={1887436} progress={45} timeLeft="About 10 seconds left" onCancel={() => {}} />
    </ul>
  );
}
```

### A failed upload

```tsx
import { FileUploadItem } from "@/components/ui/file-upload";

export function Failed() {
  return (
    <ul className="m-0 list-none p-0">
      <FileUploadItem name="payslips-october-2026.xlsx" size={4404019} status="error" progress={62} error="The upload stopped. Check your connection and try again" onRetry={() => {}} onRemove={() => {}} />
    </ul>
  );
}
```

### Employer payslip files

```tsx
import { FileUpload } from "@/components/ui/file-upload";

export function PayslipFiles() {
  return <FileUpload label="Payslip files" hint="XLSX or CSV, up to 10 MB each" multiple accept=".xlsx,.csv" maxSize={10 * 1024 * 1024} />;
}
```

### Required, checked on submit

```tsx
import { FileUpload } from "@/components/ui/file-upload";

export function Certificate({ missing }: { missing: boolean }) {
  return <FileUpload label="Medical certificate" hint="PDF or JPG, up to 5 MB" required accept=".pdf,.jpg,.jpeg" maxSize={5 * 1024 * 1024} error={missing ? "Add the medical certificate" : undefined} />;
}
```

### French

```tsx
import { FileUpload } from "@/components/ui/file-upload";

export function FrenchUpload() {
  return (
    <FileUpload
      label="Acte de naissance"
      hint="PDF ou JPG, 5 Mo maximum"
      accept=".pdf,.jpg,.jpeg"
      maxSize={5 * 1024 * 1024}
      text={{ choose: () => "Choisir un fichier", title: () => "Choisissez un fichier ou glissez-le ici", drop: "Déposez pour ajouter" }}
    />
  );
}
```

## Bad examples, with the fix

### A bare file input (review only)

A raw `<input type="file">` with no label, no accepted types and no progress. Fix: `<FileUpload label="Medical report" hint="PDF, JPG or PNG, up to 5 MB" />`, with a row per file.

### Restyled zone

```tsx bad colour-literal
import { FileUpload } from "@/components/ui/file-upload";

export function Restyled() {
  return <FileUpload label="Medical report" hint="PDF, up to 5 MB" className="border-[#3725c7]" />;
}
```

Fix: leave colours to the component; `className` is layout only.

### A size prop that does not exist

```tsx bad unknown-prop
import { FileUpload } from "@/components/ui/file-upload";

export function Report() {
  return <FileUpload label="Medical report" maxFileSize={5000000} />;
}
```

Fix: `maxSize` in bytes, and say the size in the hint.

### No types or size in the hint (review only)

A zone that says only "Upload your document". People find out the rules by failing. Fix: `hint="PDF, JPG or PNG, up to 5 MB"`.
