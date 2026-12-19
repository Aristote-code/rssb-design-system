# Progress bar: rules for agents

Shows how far a measurable task has got ("Uploading payslip.pdf, 64%"), with time left under the bar and the outcome in words when it ends. Facts (props, values, sizes, tokens) are in [progress-bar.spec.json](progress-bar.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/progress-bar.tsx` to `components/ui/progress-bar.tsx` unchanged (it needs `docs/lib/cn.ts`, `tokens.css`, the RSSB preset and the Icon files), then:

```tsx
import { ProgressBar } from "@/components/ui/progress-bar";

export function Example() {
  return <ProgressBar label="Uploading payslip.pdf" value={64} hint="About 15 seconds left" />;
}
```

## Which loading indicator

| What is happening | Use |
|---|---|
| Someone pressed a button and waits for its result | Button `loading` (at once, label kept) |
| A region whose layout is known loads: a list, a card, a table | Skeleton ([skeleton.md](skeleton.md)) |
| A small module, or a layout you cannot predict, loads for a few seconds | Spinner, with words ([spinner.md](spinner.md)) |
| Work you can measure (uploads, batches), or more than about 10 seconds | ProgressBar |
| A process that takes days: a claim in review, a pension application | A status Badge ("In review"), never a bar |

## Rules

1. **Only for progress you can measure.** `value` is the percent done, 0 to 100. Progress you cannot measure is a Spinner; profile completeness and processes that take days are not progress bars.
2. **The label names the task:** "Uploading payslip.pdf", "Sending payslips", "Downloading statement for 2024". Never "Upload in progress…" or a bare percent.
3. **Value:** the percent by default; `valueText` for steps when they mean more ("2 of 3 files", "48 of 120 payslips"). It is the progressbar's spoken value too.
4. **Hint while it runs:** time left in words, rounded up: "About 15 seconds left", "About 2 minutes left". Never "15s". Leave the hint out rather than guess. A long task may add one short instruction ("You can leave this page", "Keep this page open").
5. **End with words.** `tone="success"` with a past-tense hint ("Uploaded"); `tone="error"` with what happened and how to fix it ("The file is larger than 5 MB. Choose a smaller file"). The bar keeps its colour: the status icon and the words carry the outcome, and they are announced once. Never a green or red bar alone.
6. **Let people stop it.** An upload or long batch gets a Button `variant="ghost"` `size="sm"` beside the bar, at the end of its label row ("Cancel upload", "Stop sending"), with `className="-my-8"` so the row keeps its height. It is composition, not a prop.
7. **Size:** `md` (8, default) for one task; `sm` (4) when several bars stack in a list (claim attachments).
8. **Fill the container.** The bar takes the width it is given; text wraps above and below it. Never fix its width.
9. **Never restyle.** `className` is for layout only; colour, height and radius come from the component.
10. **Text** comes from the translation files (Kinyarwanda, English, French). File names stay as the person named them.

## Good examples

### An upload with a cancel action

```tsx
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";

export function PayslipUpload({ percent, onCancel }: { percent: number; onCancel: () => void }) {
  return (
    <div className="flex items-start gap-8">
      <ProgressBar className="flex-1" label="Uploading payslip.pdf" value={percent} hint="About 15 seconds left" />
      <Button variant="ghost" size="sm" className="-my-8" onClick={onCancel}>
        Cancel upload
      </Button>
    </div>
  );
}
```

### Steps instead of a percent

```tsx
import { ProgressBar } from "@/components/ui/progress-bar";

export function SendingPayslips() {
  return <ProgressBar label="Sending payslips" value={40} valueText="48 of 120 payslips" hint="About 2 minutes left. You can leave this page" />;
}
```

### Done

```tsx
import { ProgressBar } from "@/components/ui/progress-bar";

export function PayslipUploaded() {
  return <ProgressBar tone="success" label="payslip.pdf" value={100} hint="Uploaded" />;
}
```

### Stopped, with the reason

```tsx
import { ProgressBar } from "@/components/ui/progress-bar";

export function ScanTooLarge() {
  return <ProgressBar tone="error" label="birth certificate scan.pdf" value={38} hint="The file is larger than 5 MB. Choose a smaller file" />;
}
```

### A list of attachments

```tsx
import { ProgressBar } from "@/components/ui/progress-bar";

export function ClaimAttachments() {
  return (
    <ul className="grid gap-16">
      <li>
        <ProgressBar size="sm" tone="success" label="hospital invoice.pdf" value={100} hint="Uploaded" />
      </li>
      <li>
        <ProgressBar size="sm" label="Uploading medical report.pdf" value={64} hint="About 15 seconds left" />
      </li>
    </ul>
  );
}
```

### A download with no estimate

```tsx
import { ProgressBar } from "@/components/ui/progress-bar";

export function StatementDownload({ percent }: { percent: number }) {
  return <ProgressBar label="Downloading statement for 2024" value={percent} />;
}
```

## Bad examples, with the fix

### A tone that does not exist

```tsx bad unknown-value
import { ProgressBar } from "@/components/ui/progress-bar";

export function Done() {
  return <ProgressBar tone="complete" label="payslip.pdf" value={100} hint="Uploaded" />;
}
```

Fix: `tone="success"`.

### The old prop name

```tsx bad unknown-prop
import { ProgressBar } from "@/components/ui/progress-bar";

export function Failed() {
  return <ProgressBar status="error" label="payslip.pdf" value={38} hint="The connection was lost. Upload the file again" />;
}
```

Fix: `tone="error"` (and leave `tone` out, or `tone="primary"`, while it runs). The old name still works for one release, and `npm run lint:usage` names the new one.

### A colour prop

```tsx bad unknown-prop
import { ProgressBar } from "@/components/ui/progress-bar";

export function Done() {
  return <ProgressBar color="green" label="payslip.pdf" value={100} />;
}
```

Fix: `tone="success"` with `hint="Uploaded"`: the icon and the words say it, the bar keeps its colour.

### Recoloured and resized

```tsx bad colour-literal arbitrary-length
import { ProgressBar } from "@/components/ui/progress-bar";

export function Upload() {
  return <ProgressBar className="h-[7px] bg-[#48e597]" label="Uploading payslip.pdf" value={64} />;
}
```

Fix: `size="sm"` (4) or `"md"` (8); never a colour.

### A bar for progress nobody can measure

```tsx bad
import { ProgressBar } from "@/components/ui/progress-bar";

export function Checking() {
  return <ProgressBar label="Upload in progress…" value={50} hint="15s" />;
}
```

Fix (review only): a made-up 50% is not progress. Use `<Spinner label="Checking eligibility" />` for an unknown wait; when it is measurable, name the task ("Uploading payslip.pdf") and give time in words ("About 15 seconds left").
